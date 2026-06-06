(function () {
  "use strict";

  var LANG_KEY = "rve_lang";
  var header = document.querySelector("[data-header]");
  var menuToggle = document.querySelector("[data-menu-toggle]");
  var mobileDrawer = document.querySelector("[data-mobile-drawer]");
  var langToggle = document.querySelector("[data-lang-toggle]");
  var langLabel = document.querySelector("[data-lang-label]");
  var leadForm = document.querySelector("[data-lead-form]");
  var formStatus = document.querySelector("[data-form-status]");

  function updateHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 80);
  }

  function closeMenu() {
    if (!menuToggle || !mobileDrawer || !header) return;
    menuToggle.classList.remove("is-active");
    mobileDrawer.classList.remove("is-open");
    header.classList.remove("is-open");
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }

  function toggleMenu() {
    if (!menuToggle || !mobileDrawer || !header) return;
    var isOpen = mobileDrawer.classList.toggle("is-open");
    menuToggle.classList.toggle("is-active", isOpen);
    header.classList.toggle("is-open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  }

  function applyText(el, value) {
    if (!value) return;
    if (value.indexOf("<") !== -1 || value.indexOf("\n") !== -1) {
      el.innerHTML = value.replace(/\n/g, "<br>");
    } else {
      el.textContent = value;
    }
  }

  function setLanguage(lang) {
    var safeLang = lang === "en" ? "en" : "vi";
    document.documentElement.lang = safeLang;
    document.querySelectorAll("[data-vi][data-en]").forEach(function (el) {
      applyText(el, el.getAttribute("data-" + safeLang));
    });
    if (langLabel) {
      langLabel.textContent = safeLang.toUpperCase();
    }
    try {
      localStorage.setItem(LANG_KEY, safeLang);
    } catch (error) {
      return;
    }
  }

  function switchLanguage() {
    var nextLang = document.documentElement.lang === "en" ? "vi" : "en";
    document.body.classList.add("lang-fading");
    window.setTimeout(function () {
      setLanguage(nextLang);
      document.body.classList.remove("lang-fading");
    }, 170);
  }

  function setupReveal() {
    var revealItems = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      revealItems.forEach(function (el) {
        el.classList.add("revealed");
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.16,
      rootMargin: "0px 0px -80px 0px"
    });

    revealItems.forEach(function (el) {
      observer.observe(el);
    });
  }

  function smoothScrollTo(target) {
    var targetTop = target.getBoundingClientRect().top + window.pageYOffset - 80;
    window.scrollTo({
      top: targetTop,
      behavior: "smooth"
    });
  }

  function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (event) {
        var hash = link.getAttribute("href");
        if (!hash || hash === "#") return;
        var target = document.querySelector(hash);
        if (!target) return;
        event.preventDefault();
        closeMenu();
        smoothScrollTo(target);
      });
    });
  }

  function setupForm() {
    if (!leadForm || !formStatus) return;
    leadForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var requiredFields = leadForm.querySelectorAll("[required]");
      var invalid = Array.prototype.find.call(requiredFields, function (field) {
        return !field.value.trim();
      });
      var isVi = document.documentElement.lang !== "en";

      if (invalid) {
        invalid.focus();
        formStatus.textContent = isVi ? "Vui lòng hoàn tất các trường bắt buộc." : "Please complete all required fields.";
        return;
      }

      var email = leadForm.querySelector('input[type="email"]');
      if (email && email.value && !email.validity.valid) {
        email.focus();
        formStatus.textContent = isVi ? "Email chưa đúng định dạng." : "Please enter a valid email.";
        return;
      }

      formStatus.textContent = isVi ? "Đăng ký thành công. Chuyên viên sẽ liên hệ trong thời gian sớm nhất." : "Registration received. An estate advisor will contact you shortly.";
      leadForm.reset();
    });
  }

  function initLanguage() {
    var storedLang = "vi";
    try {
      storedLang = localStorage.getItem(LANG_KEY) || "vi";
    } catch (error) {
      storedLang = "vi";
    }
    setLanguage(storedLang);
  }

  window.addEventListener("scroll", updateHeader, { passive: true });
  if (menuToggle) {
    menuToggle.addEventListener("click", toggleMenu);
  }
  if (langToggle) {
    langToggle.addEventListener("click", switchLanguage);
  }

  initLanguage();
  updateHeader();
  setupReveal();
  setupSmoothScroll();
  setupForm();
})();
