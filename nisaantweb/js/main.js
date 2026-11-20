/* =============================================================================
   R.K. TECH CERAMIC LAB — Main Script (readable source)
   -----------------------------------------------------------------------------
   Modules:
   1. Mobile navigation (ARIA-aware hamburger menu)
   2. Back-to-top button
   3. Scroll-reveal animations (respects prefers-reduced-motion)
   4. Interactive plate surface inspector (product page)
   5. B2B inquiry form → WhatsApp / Email hand-off (contact page)
   A minified build of this file lives at js/main.min.js
   ========================================================================== */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  /* ---------------------------------------------------------------------------
     1. MOBILE NAVIGATION
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      menu.hidden = !open;
      var label = open ? "Close main menu" : "Open main menu";
      toggle.setAttribute("aria-label", label);
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Close when a link inside the drawer is chosen
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    // Close on Escape and return focus to the toggle
    document.addEventListener("keydown", function (event) {
      if (
        event.key === "Escape" &&
        toggle.getAttribute("aria-expanded") === "true"
      ) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Close the drawer when switching to the desktop breakpoint
    var desktopQuery = window.matchMedia("(min-width: 64rem)");
    var onBreakpoint = function (event) {
      if (event.matches) setOpen(false);
    };
    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener("change", onBreakpoint);
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(onBreakpoint);
    }
  }

  /* ---------------------------------------------------------------------------
     2. BACK-TO-TOP BUTTON
     ------------------------------------------------------------------------ */
  function initBackToTop() {
    var button = document.querySelector("[data-back-to-top]");
    if (!button) return;

    var THRESHOLD = 480;

    function update() {
      button.classList.toggle("is-visible", window.scrollY > THRESHOLD);
    }

    window.addEventListener("scroll", update, { passive: true });
    update();

    button.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
      });
      // Move keyboard focus to the top of the document
      var header = document.querySelector(".site-header");
      if (header) {
        header.setAttribute("tabindex", "-1");
        header.focus({ preventScroll: true });
      }
    });
  }

  /* ---------------------------------------------------------------------------
     3. SCROLL REVEAL (progressive enhancement)
        Content stays visible when JS is unavailable or motion is reduced.
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    var targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;

    function show(el) {
      el.classList.add("is-visible");
    }

    var supportsObserver =
      "IntersectionObserver" in window && !prefersReducedMotion.matches;

    // No observer support or user prefers reduced motion → show everything.
    if (!supportsObserver) {
      targets.forEach(show);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            show(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    // Immediate pass: reveal anything already inside the viewport on load
    // (also guarantees content shows if observer callbacks are throttled).
    var vh = window.innerHeight || document.documentElement.clientHeight;
    targets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < vh && rect.bottom > 0) {
        show(el);
      } else {
        observer.observe(el);
      }
    });

    // Failsafe sweep: if observer callbacks never run (background/throttled
    // rendering), reveal any element that has scrolled into view anyway.
    function sweep() {
      var height = window.innerHeight || document.documentElement.clientHeight;
      targets.forEach(function (el) {
        if (el.classList.contains("is-visible")) return;
        var rect = el.getBoundingClientRect();
        if (rect.top < height + 80 && rect.bottom > -80) {
          show(el);
          observer.unobserve(el);
        }
      });
    }

    setTimeout(sweep, 1200);

    var sweepPending = false;
    window.addEventListener(
      "scroll",
      function () {
        if (sweepPending) return;
        sweepPending = true;
        setTimeout(function () {
          sweepPending = false;
          sweep();
        }, 150);
      },
      { passive: true }
    );
  }

  /* ---------------------------------------------------------------------------
     4. PLATE SURFACE INSPECTOR (product page)
     ------------------------------------------------------------------------ */
  function initSurfaceInspector() {
    var box = document.getElementById("plate-box");
    var label = document.getElementById("plate-label");
    var desc = document.getElementById("plate-desc");
    var buttons = document.querySelectorAll("[data-surface]");
    if (!box || !label || !desc || !buttons.length) return;

    var content = {
      front: {
        texture: "clay-front-texture",
        label: "Front Side: Smooth Friction-Free Contact Surface",
        desc: "<strong>Front Side:</strong> Ultra-smooth, uniform clay surface supports the sanitaryware base without sticking, preventing bottom cracks and alumina wash defects.",
      },
      back: {
        texture: "clay-back-waffle",
        label: "Back Side: Reinforced Diamond Waffle Grid",
        desc: "<strong>Back Side:</strong> Precision diamond-ribbed grid architecture increases mechanical strength and promotes uniform thermal gas flow under the setter plate.",
      },
    };

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var side = button.getAttribute("data-surface");
        var data = content[side];
        if (!data) return;

        box.classList.remove("clay-front-texture", "clay-back-waffle");
        box.classList.add(data.texture);
        label.textContent = data.label;
        desc.innerHTML = data.desc;

        buttons.forEach(function (other) {
          other.setAttribute(
            "aria-pressed",
            String(other === button)
          );
        });
      });
    });
  }

  /* ---------------------------------------------------------------------------
     5. B2B INQUIRY FORM → WHATSAPP / EMAIL
     ------------------------------------------------------------------------ */
  function getFormSummary(form) {
    var value = function (id) {
      var el = form.querySelector("#" + id);
      return el ? el.value.trim() : "";
    };

    var checkedSizes = Array.prototype.map
      .call(
        form.querySelectorAll('input[name="size"]:checked'),
        function (cb) {
          return cb.value;
        }
      )
      .join(", ");

    var name = value("f-name");
    var company = value("f-company");
    var role = value("f-role");
    var phone = value("f-phone");
    var message = value("f-message");

    return {
      name: name,
      company: company,
      role: role,
      phone: phone,
      message: message,
      sizes: checkedSizes || "Not specified",
      text:
        "Hello R.K. Tech Ceramic Lab,\n\nNew Website Inquiry:\n• Name: " +
        name +
        "\n• Company: " +
        company +
        "\n• Designation: " +
        (role || "N/A") +
        "\n• Phone: " +
        phone +
        "\n• Interested Sizes: " +
        (checkedSizes || "Not specified") +
        "\n• Details: " +
        (message || "Requesting trial sample / quotation."),
    };
  }

  function initInquiryForm() {
    var form = document.getElementById("b2b-form");
    if (!form) return;

    var status = document.getElementById("form-status");

    function showStatus(message, type) {
      if (!status) return;
      status.textContent = message;
      status.className = "form-status is-visible form-status--" + type;
    }

    // WhatsApp (form submit)
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var data = getFormSummary(form);
      var url =
        "https://wa.me/919998113888?text=" + encodeURIComponent(data.text);
      window.open(url, "_blank", "noopener,noreferrer");
      showStatus(
        "Opening WhatsApp with your inquiry details… If nothing happens, use the Email button instead.",
        "success"
      );
    });

    // Email (explicit button)
    var emailBtn = document.getElementById("send-email");
    if (emailBtn) {
      emailBtn.addEventListener("click", function () {
        var data = getFormSummary(form);

        if (!data.name || !data.company) {
          showStatus(
            "Please enter your Name and Company Name first.",
            "error"
          );
          var firstInvalid = !data.name
            ? form.querySelector("#f-name")
            : form.querySelector("#f-company");
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        var subject =
          "Setter Plate Inquiry from " + data.company + " (" + data.name + ")";
        var mailto =
          "mailto:rktechceramic@gmail.com?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(data.text);
        window.location.href = mailto;
        showStatus("Opening your email app with the inquiry…", "success");
      });
    }
  }

  /* ---------------------------------------------------------------------------
     6. COPYRIGHT YEAR
     ------------------------------------------------------------------------ */
  function initYear() {
    var nodes = document.querySelectorAll("[data-year]");
    if (!nodes.length) return;
    var year = String(new Date().getFullYear());
    nodes.forEach(function (el) {
      el.textContent = year;
    });
  }

  /* ---------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  function boot() {
    initMobileNav();
    initBackToTop();
    initScrollReveal();
    initSurfaceInspector();
    initInquiryForm();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
