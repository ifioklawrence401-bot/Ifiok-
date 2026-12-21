/**
 * Ifiok Stanislaus — Portfolio interactions
 * Nav, scroll reveal, form feedback, year
 */

(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("primary-nav");
  const navLinks = nav ? nav.querySelectorAll("a[href^='#']") : [];
  const form = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const yearEl = document.getElementById("year");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Sticky header state */
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile nav */
  const setNavOpen = (open) => {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      setNavOpen(open);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setNavOpen(false);
    });
  }

  /* Active section highlight */
  const sections = document.querySelectorAll("main section[id]");
  const setActiveLink = () => {
    const offset = window.scrollY + 100;
    let current = "";
    sections.forEach((section) => {
      if (section.offsetTop <= offset) {
        current = section.id;
      }
    });
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      const isActive = href === `#${current}`;
      if (isActive) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };
  window.addEventListener("scroll", setActiveLink, { passive: true });
  setActiveLink();

  /* Scroll reveal */
  const revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* Contact form — composes a pre-filled email and hands it to the visitor's
     mail app. Nothing is stored or transmitted by this page. If the form has a
     data-mailto attribute that address is used; otherwise we fall back to the
     mailto: link already in the contact aside. */
  if (form && formStatus) {
    const fallbackLink = document.querySelector('.aside-email a[href^="mailto:"]');
    const contactEmail =
      (form.dataset.mailto || "").trim() ||
      (fallbackLink ? fallbackLink.getAttribute("href").replace(/^mailto:/i, "") : "");

    const defaultNote = formStatus.textContent;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      formStatus.classList.remove("is-success", "is-error");

      if (!form.checkValidity()) {
        form.reportValidity();
        formStatus.textContent = "Please complete the required fields.";
        formStatus.classList.add("is-error");
        return;
      }

      const value = (field) => String(form.elements.namedItem(field)?.value || "").trim();
      const name = value("name");
      const email = value("email");
      const org = value("org");
      const message = value("message");

      if (!contactEmail) {
        formStatus.textContent =
          "No contact email is configured yet. Add data-mailto to the form, or a mailto: link in the contact aside.";
        formStatus.classList.add("is-error");
        return;
      }

      const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
      const body = encodeURIComponent(
        [
          "Hello Ifiok,",
          "",
          message,
          "",
          "---",
          `Name: ${name}`,
          `Email: ${email}`,
          org ? `Organization: ${org}` : null,
          "",
          "Sent from the portfolio contact form.",
        ]
          .filter((line) => line !== null)
          .join("\n")
      );

      formStatus.textContent = "Opening your email app…";
      formStatus.classList.add("is-success");

      window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;

      // Restore the hint once the mail app has had time to open.
      window.setTimeout(() => {
        if (formStatus.textContent === "Opening your email app…") {
          formStatus.textContent = defaultNote;
          formStatus.classList.remove("is-success");
        }
      }, 6000);
    });
  }

  /* CV button placeholder */
  const cv = document.getElementById("cv-download");
  if (cv) {
    cv.addEventListener("click", (e) => {
      e.preventDefault();
      formStatus?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
      if (formStatus) {
        formStatus.classList.remove("is-success");
        formStatus.classList.add("is-error");
        formStatus.textContent = "CV file not uploaded yet — add your PDF and link it here.";
      }
    });
  }
})();
