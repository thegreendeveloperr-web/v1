const express = require("express");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";
const contactAttempts = new Map();
const publicDir = path.join(__dirname, "public");

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({ extended: true, limit: "32kb" }));

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
      "img-src 'self' https://images.unsplash.com data:",
      "font-src 'self' https://fonts.gstatic.com data:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "script-src 'self' 'unsafe-inline'",
      "connect-src 'self'",
      "object-src 'none'",
      "upgrade-insecure-requests"
    ].join("; ")
  );
  next();
});

app.use(
  express.static(publicDir, {
    etag: true,
    maxAge: isProduction ? "7d" : 0,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".html")) {
        res.setHeader("Cache-Control", "no-store");
      }
    }
  })
);

app.use(
  "/public",
  express.static(publicDir, {
    etag: true,
    maxAge: isProduction ? "7d" : 0,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".html")) {
        res.setHeader("Cache-Control", "no-store");
      }
    }
  })
);

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

app.post("/contact", (req, res) => {
  const rateLimit = rateLimitContact(req.ip);

  if (!rateLimit.allowed) {
    return res.status(429).json({
      success: false,
      message: "Troppe richieste ravvicinate. Riprova tra qualche minuto."
    });
  }

  const validation = validateContact(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      message: "Controlla i campi evidenziati e riprova.",
      errors: validation.errors
    });
  }

  const request = validation.data;

  console.info("New Terra d'Etna booking request", {
    name: request.name,
    email: request.email,
    phone: request.phone,
    arrival: request.arrival,
    departure: request.departure,
    nights: request.nights,
    message: request.message,
    receivedAt: new Date().toISOString()
  });

  return res.status(200).json({
    success: true,
    message: "Grazie, abbiamo ricevuto la tua richiesta. Ti risponderemo entro 24 ore."
  });
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, "views", "index.html"));
});

app.use((err, req, res, next) => {
  console.error("Unhandled server error", err);
  res.status(500).json({
    success: false,
    message: "Si e verificato un errore inatteso. Riprova piu tardi."
  });
});

const server = app.listen(PORT, () => {
  console.log(`Terra d'Etna is running at http://localhost:${PORT}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Stop the existing server or run "$env:PORT=3001; npm run dev" in PowerShell.`);
    process.exit(1);
  }

  throw error;
});

function rateLimitContact(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxAttempts = 8;
  const history = contactAttempts.get(ip) || [];
  const recent = history.filter((timestamp) => now - timestamp < windowMs);

  if (recent.length >= maxAttempts) {
    contactAttempts.set(ip, recent);
    return { allowed: false };
  }

  recent.push(now);
  contactAttempts.set(ip, recent);
  return { allowed: true };
}

function validateContact(body) {
  const errors = {};

  if (clean(body.website)) {
    errors.form = "Richiesta non valida.";
  }

  const data = {
    name: clean(body.name, 90),
    email: clean(body.email, 120).toLowerCase(),
    phone: clean(body.phone, 32),
    arrival: clean(body.arrival, 16),
    departure: clean(body.departure, 16),
    message: clean(body.message, 900)
  };

  const arrivalDate = parseDate(data.arrival);
  const departureDate = parseDate(data.departure);

  if (data.name.length < 2) {
    errors.name = "Inserisci nome e cognome.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = "Inserisci un indirizzo email valido.";
  }

  if (!/^[+()0-9\s.-]{7,24}$/.test(data.phone)) {
    errors.phone = "Inserisci un numero di telefono valido.";
  }

  if (!arrivalDate || !isTodayOrFuture(arrivalDate)) {
    errors.arrival = "Seleziona una data di arrivo valida.";
  }

  if (!departureDate || !arrivalDate || departureDate <= arrivalDate) {
    errors.departure = "La partenza deve essere successiva all'arrivo.";
  }

  if (data.message.length > 900) {
    errors.message = "Il messaggio deve essere piu breve.";
  }

  data.nights = arrivalDate && departureDate ? daysBetween(arrivalDate, departureDate) : 0;

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data
  };
}

function clean(value, maxLength = 120) {
  return String(value || "")
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) ? date : null;
}

function isTodayOrFuture(date) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return date >= today;
}

function daysBetween(start, end) {
  const day = 24 * 60 * 60 * 1000;
  return Math.round((end.getTime() - start.getTime()) / day);
}
