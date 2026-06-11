(function () {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector("[data-header]");
  const nav = document.querySelector("[data-nav]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const contactForm = document.querySelector("#contactForm");

  document.querySelector("[data-year]").textContent = new Date().getFullYear();

  initHeader();
  initScrollProgress();
  initNavigation();
  initCursor();
  initSpotlight();
  initMagnetic();
  initTilt();
  initReveal();
  initCounters();
  initParallax();
  initCarousel();
  initFaq();
  initBookingForm();
  initDateFields();

  function initHeader() {
    const updateHeader = () => {
      header?.classList.toggle("is-scrolled", window.scrollY > 24);
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  function initNavigation() {
    if (!nav || !navToggle) return;

    const closeNav = () => {
      document.body.classList.remove("nav-open");
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Apri menu");
    };

    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      document.body.classList.toggle("nav-open", !isOpen);
      nav.classList.toggle("is-open", !isOpen);
      navToggle.setAttribute("aria-expanded", String(!isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Apri menu" : "Chiudi menu");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });
  }

  function initScrollProgress() {
    const progress = document.querySelector("[data-scroll-progress]");
    if (!progress) return;

    let ticking = false;

    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
      progress.style.setProperty("--scroll-progress", String(Math.min(Math.max(ratio, 0), 1)));
      ticking = false;
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
  }

  function initCursor() {
    const cursor = document.querySelector("[data-cursor]");
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (!cursor || prefersReducedMotion || coarsePointer) return;

    const interactiveSelector = "a, button, input, textarea, [data-tilt]";

    window.addEventListener(
      "pointermove",
      (event) => {
        cursor.classList.add("is-visible");
        cursor.style.setProperty("--cursor-x", `${event.clientX}px`);
        cursor.style.setProperty("--cursor-y", `${event.clientY}px`);
        cursor.classList.toggle("is-active", Boolean(event.target.closest(interactiveSelector)));
      },
      { passive: true }
    );

    window.addEventListener("pointerleave", () => {
      cursor.classList.remove("is-visible", "is-active");
    });
  }

  function initSpotlight() {
    const spotlight = document.querySelector("[data-spotlight]");
    if (!spotlight || prefersReducedMotion) return;

    spotlight.addEventListener(
      "pointermove",
      (event) => {
        const rect = spotlight.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        spotlight.style.setProperty("--spotlight-x", `${x.toFixed(2)}%`);
        spotlight.style.setProperty("--spotlight-y", `${y.toFixed(2)}%`);
      },
      { passive: true }
    );
  }

  function initMagnetic() {
    if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

    document.querySelectorAll("[data-magnetic]").forEach((item) => {
      item.addEventListener("pointermove", (event) => {
        const rect = item.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        item.style.transform = `translate3d(${(x * 0.16).toFixed(2)}px, ${(y * 0.22).toFixed(2)}px, 0)`;
      });

      item.addEventListener("pointerleave", () => {
        item.style.transform = "";
      });
    });
  }

  function initTilt() {
    if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const rotateX = ((y / rect.height) - 0.5) * -5;
        const rotateY = ((x / rect.width) - 0.5) * 5;

        card.style.setProperty("--card-x", `${((x / rect.width) * 100).toFixed(2)}%`);
        card.style.setProperty("--card-y", `${((y / rect.height) * 100).toFixed(2)}%`);
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
        card.style.removeProperty("--card-x");
        card.style.removeProperty("--card-y");
      });
    });
  }

  function initReveal() {
    const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
    const staggerGroups = document.querySelectorAll("[data-stagger]");

    staggerGroups.forEach((group) => {
      Array.from(group.querySelectorAll("[data-reveal]")).forEach((item, index) => {
        item.style.setProperty("--reveal-delay", `${Math.min(index * 120, 480)}ms`);
      });
    });

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
    );

    revealItems.forEach((item) => observer.observe(item));
  }

  function initCounters() {
    const counters = Array.from(document.querySelectorAll("[data-counter]"));
    if (!counters.length) return;

    const runCounter = (counter) => {
      if (counter.dataset.counted === "true") return;

      counter.dataset.counted = "true";
      const target = Number(counter.dataset.target || 0);
      const decimals = Number(counter.dataset.decimals || 0);
      const duration = prefersReducedMotion ? 1 : 1800;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = target * eased;
        counter.textContent = value.toFixed(decimals).replace(".", ",");

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          counter.textContent = target.toFixed(decimals).replace(".", ",");
        }
      };

      requestAnimationFrame(tick);
    };

    if (!("IntersectionObserver" in window)) {
      counters.forEach(runCounter);
      return;
    }

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  }

  function initParallax() {
    if (prefersReducedMotion) return;

    const parallaxItems = Array.from(document.querySelectorAll("[data-parallax]"));
    const heroImage = document.querySelector(".hero__image");
    let ticking = false;

    const update = () => {
      const scrollY = window.scrollY;

      if (heroImage) {
        heroImage.style.setProperty("--hero-offset", `${scrollY * 0.16}px`);
      }

      parallaxItems.forEach((item) => {
        const rect = item.getBoundingClientRect();
        const strength = Number(item.dataset.parallax || 0.08);
        const viewportCenter = window.innerHeight / 2;
        const itemCenter = rect.top + rect.height / 2;
        const offset = (viewportCenter - itemCenter) * strength;
        item.style.setProperty("--parallax-y", `${offset.toFixed(2)}px`);
      });

      ticking = false;
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
  }

  function initCarousel() {
    const carousel = document.querySelector("[data-carousel]");
    if (!carousel) return;

    const slides = Array.from(carousel.querySelectorAll("[data-slide]"));
    const prevButton = carousel.querySelector("[data-carousel-prev]");
    const nextButton = carousel.querySelector("[data-carousel-next]");
    const dotsWrap = carousel.querySelector("[data-carousel-dots]");
    let current = 0;
    let timer = null;

    slides.forEach((slide, index) => {
      slide.id = `testimonial-slide-${index + 1}`;

      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", `Mostra testimonianza ${index + 1}`);
      dot.setAttribute("aria-controls", slide.id);
      dot.addEventListener("click", () => {
        showSlide(index);
        restartTimer();
      });
      dotsWrap.appendChild(dot);
    });

    const dots = Array.from(dotsWrap.querySelectorAll("button"));

    const showSlide = (index) => {
      current = (index + slides.length) % slides.length;

      slides.forEach((slide, slideIndex) => {
        const active = slideIndex === current;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });

      dots.forEach((dot, dotIndex) => {
        const active = dotIndex === current;
        dot.setAttribute("aria-selected", String(active));
        dot.tabIndex = active ? 0 : -1;
      });
    };

    const next = () => showSlide(current + 1);
    const prev = () => showSlide(current - 1);
    const startTimer = () => {
      if (prefersReducedMotion) return;
      timer = window.setInterval(next, 7600);
    };
    const stopTimer = () => {
      if (timer) window.clearInterval(timer);
      timer = null;
    };
    const restartTimer = () => {
      stopTimer();
      startTimer();
    };

    prevButton?.addEventListener("click", () => {
      prev();
      restartTimer();
    });
    nextButton?.addEventListener("click", () => {
      next();
      restartTimer();
    });

    carousel.addEventListener("mouseenter", stopTimer);
    carousel.addEventListener("mouseleave", startTimer);
    carousel.addEventListener("focusin", stopTimer);
    carousel.addEventListener("focusout", startTimer);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopTimer();
      else startTimer();
    });

    showSlide(0);
    startTimer();
  }

  function initFaq() {
    const faqButtons = Array.from(document.querySelectorAll("[data-faq-button]"));

    faqButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const panel = document.getElementById(button.getAttribute("aria-controls"));
        const isOpen = button.getAttribute("aria-expanded") === "true";

        button.setAttribute("aria-expanded", String(!isOpen));
        if (panel) panel.hidden = isOpen;
      });
    });
  }

  function initBookingForm() {
    if (!contactForm) return;

    const submitButton = contactForm.querySelector("[data-submit]");
    const status = contactForm.querySelector("#response");

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearFormErrors(contactForm);

      if (!contactForm.checkValidity()) {
        showNativeValidation(contactForm);
        return;
      }

      if (isStaticPagesHost()) {
        contactForm.reset();
        setStatus(
          status,
          "Su GitHub Pages il backend non e attivo. Per questa demo contattaci via email o WhatsApp.",
          false
        );
        initDateFields();
        return;
      }

      setFormLoading(submitButton, status, true);

      try {
        const response = await fetch(contactForm.action, {
          method: "POST",
          headers: {
            Accept: "application/json"
          },
          body: new URLSearchParams(new FormData(contactForm))
        });
        const payload = await response.json();

        if (!response.ok) {
          showServerErrors(contactForm, payload.errors || {});
          setStatus(status, payload.message || "Controlla i campi e riprova.", true);
          return;
        }

        contactForm.reset();
        setStatus(status, payload.message || "Richiesta inviata con successo.", false);
        initDateFields();
      } catch (error) {
        setStatus(status, "Non siamo riusciti a inviare la richiesta. Riprova tra poco.", true);
      } finally {
        setFormLoading(submitButton, status, false);
      }
    });
  }

  function initDateFields() {
    const arrival = document.querySelector("#arrival");
    const departure = document.querySelector("#departure");
    if (!arrival || !departure) return;

    const today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    const todayValue = today.toISOString().slice(0, 10);
    arrival.min = todayValue;
    departure.min = todayValue;

    arrival.addEventListener("change", () => {
      departure.min = arrival.value || todayValue;
      if (departure.value && arrival.value && departure.value <= arrival.value) {
        departure.value = "";
      }
    });
  }

  function clearFormErrors(form) {
    form.querySelectorAll("[aria-invalid='true']").forEach((field) => {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
    });
    form.querySelectorAll(".field-error").forEach((error) => {
      error.textContent = "";
    });
  }

  function showNativeValidation(form) {
    const invalidField = form.querySelector(":invalid");

    if (invalidField) {
      const error = getFieldError(invalidField);
      setFieldError(invalidField, error || "Campo obbligatorio.");
      invalidField.focus();
    }
  }

  function getFieldError(field) {
    if (field.validity.valueMissing) return "Questo campo e richiesto.";
    if (field.validity.typeMismatch) return "Inserisci un valore valido.";
    if (field.validity.rangeUnderflow) return "Seleziona una data valida.";
    return "";
  }

  function showServerErrors(form, errors) {
    Object.entries(errors).forEach(([name, message]) => {
      const field = form.elements[name];
      if (field) setFieldError(field, message);
    });

    const firstInvalid = form.querySelector("[aria-invalid='true']");
    firstInvalid?.focus();
  }

  function setFieldError(field, message) {
    const error = document.getElementById(`${field.id}-error`);
    field.setAttribute("aria-invalid", "true");

    if (error) {
      error.textContent = message;
      field.setAttribute("aria-describedby", error.id);
    }
  }

  function setFormLoading(button, status, loading) {
    if (!button) return;

    button.disabled = loading;
    button.textContent = loading ? "Invio in corso..." : "Invia richiesta";

    if (loading && status) {
      setStatus(status, "Stiamo preparando la tua richiesta...", false);
    }
  }

  function setStatus(status, message, isError) {
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("is-error", Boolean(isError));
  }

  function isStaticPagesHost() {
    return window.location.hostname.endsWith("github.io");
  }
})();
