document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const nav = document.querySelector(".site-nav");
  const menu = document.getElementById("navLinks");
  const menuButton = nav?.querySelector(".navbar-toggler");

  const updateNav = () => {
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 24);
  };
  updateNav();
  window.addEventListener("scroll", updateNav, { passive: true });

  if (nav) {
    const updateNavHeight = () => {
      const height = Math.ceil(nav.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--nav-height", `${height}px`);
    };
    updateNavHeight();
    if ("ResizeObserver" in window) new ResizeObserver(updateNavHeight).observe(nav);
    else window.addEventListener("resize", updateNavHeight);
  }

  if (menu && menuButton && window.bootstrap) {
    const closeMenu = () => {
      const collapse = window.bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false });
      if (menu.classList.contains("collapsing")) {
        menu.addEventListener("shown.bs.collapse", () => collapse.hide(), { once: true });
      } else {
        collapse.hide();
      }
    };

    menu.addEventListener("click", (event) => {
      if (menuButton.getAttribute("aria-expanded") === "true" && event.target.closest('a[href^="#"]')) {
        closeMenu();
      }
    });

    nav.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || menuButton.getAttribute("aria-expanded") !== "true") return;
      closeMenu();
      menuButton.focus();
    });
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const gallery = document.getElementById("portfolio-carousel");
  const carousel = gallery && window.bootstrap?.Carousel.getOrCreateInstance(gallery);
  if (carousel) {
    const toggle = document.getElementById("gallery-playback");
    const stage = gallery.querySelector(".carousel-inner");
    let isPlaying;

    const setPlayback = (play) => {
      isPlaying = play;
      toggle.textContent = play ? "Pause slideshow" : "Play slideshow";
      stage.setAttribute("aria-live", play ? "off" : "polite");
      if (play) carousel.cycle();
      else carousel.pause();
    };

    toggle.addEventListener("click", () => setPlayback(!isPlaying));
    gallery.addEventListener("focusin", (event) => {
      if (event.target.matches(":focus-visible")) setPlayback(false);
    });
    reducedMotion.addEventListener("change", (event) => {
      if (event.matches) setPlayback(false);
    });

    setPlayback(!reducedMotion.matches);
    toggle.hidden = false;
  }

  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

  const countDuration = 1000;
  const statsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
      if (!isIntersecting || intersectionRatio < 0.5) return;
      observer.unobserve(target);
      if (reducedMotion.matches) return;

      const total = Number(target.dataset.countTo);
      const currency = target.dataset.currency;
      const format = new Intl.NumberFormat("en-US", currency ? {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      } : {});
      let start;

      const count = (timestamp) => {
        start ??= timestamp;
        const progress = reducedMotion.matches ? 1 : Math.min((timestamp - start) / countDuration, 1);
        target.textContent = format.format(1 + Math.floor((total - 1) * progress));

        if (progress < 1) window.requestAnimationFrame(count);
      };

      window.requestAnimationFrame(count);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll("#stats [data-count-to]").forEach((counter) => {
    statsObserver.observe(counter);
  });
});
