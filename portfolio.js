document.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) {
    lucide.createIcons();
  }

  const mobileToggle = document.querySelector("[data-mobile-toggle]");
  const nav = document.querySelector("[data-nav]");
  const navLinks = [...document.querySelectorAll(".main-nav a")];
  const backToTop = document.querySelector("[data-back-to-top]");

  const refreshIcons = () => {
    if (window.lucide) {
      lucide.createIcons();
    }
  };

  const setMobileMenu = (isOpen, shouldFocus = false) => {
    nav?.classList.toggle("is-open", isOpen);
    mobileToggle?.setAttribute("aria-expanded", String(isOpen));
    mobileToggle?.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");

    if (mobileToggle) {
      mobileToggle.innerHTML = isOpen ? '<i data-lucide="x"></i>' : '<i data-lucide="menu"></i>';
      refreshIcons();
    }

    if (isOpen && shouldFocus) {
      navLinks[0]?.focus();
    }
  };

  mobileToggle?.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = mobileToggle.getAttribute("aria-expanded") !== "true";
    setMobileMenu(isOpen, isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId?.startsWith("#")) {
        return;
      }

      const target = document.querySelector(targetId);
      if (!target) {
        return;
      }

      event.preventDefault();
      const headerOffset = Number.parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset + 2;
      window.scrollTo({ top, behavior: "smooth" });

      setMobileMenu(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileToggle?.getAttribute("aria-expanded") === "true") {
      setMobileMenu(false);
      mobileToggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    const isOpen = mobileToggle?.getAttribute("aria-expanded") === "true";
    const target = event.target;

    if (!isOpen || !(target instanceof Node)) {
      return;
    }

    if (!nav?.contains(target) && !mobileToggle?.contains(target)) {
      setMobileMenu(false);
    }
  });

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const sections = [...document.querySelectorAll(".section-anchor[id]")];
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) {
        return;
      }

      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${visible.target.id}`);
      });
    },
    {
      rootMargin: "-30% 0px -55% 0px",
      threshold: [0.08, 0.2, 0.42],
    }
  );

  sections.forEach((section) => observer.observe(section));

  // ─── Carousel ───
  document.querySelectorAll(".carousel-container").forEach((container) => {
    const track = container.querySelector(".carousel-track");
    const slides = [...container.querySelectorAll(".carousel-slide")];
    const prevBtn = container.querySelector(".carousel-prev");
    const nextBtn = container.querySelector(".carousel-next");
    const dotsWrap = container.querySelector(".carousel-dots");
    const captionText = container.querySelector(".carousel-caption-text");
    const counter = container.querySelector(".carousel-counter");
    const total = slides.length;
    let current = 0;

    if (!total) return;

    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.className = "carousel-dot" + (i === 0 ? " is-active" : "");
      dot.type = "button";
      dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
      dot.addEventListener("click", () => goTo(i));
      dotsWrap.appendChild(dot);
    });

    const dots = [...dotsWrap.querySelectorAll(".carousel-dot")];

    function goTo(index) {
      current = ((index % total) + total) % total;
      track.style.transform = `translateX(-${current * 100}%)`;

      dots.forEach((d, i) => {
        const isActive = i === current;
        d.classList.toggle("is-active", isActive);
        d.setAttribute("aria-current", isActive ? "true" : "false");
      });

      if (captionText) {
        captionText.textContent = slides[current].dataset.caption || "";
      }
      if (counter) {
        counter.textContent = `${current + 1} / ${total}`;
      }
    }

    prevBtn?.addEventListener("click", () => goTo(current - 1));
    nextBtn?.addEventListener("click", () => goTo(current + 1));

    // Keyboard navigation
    container.setAttribute("tabindex", "0");
    container.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(current - 1);
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(current + 1);
      }
    });

    let startX = 0;
    container.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });
    container.addEventListener("touchend", (e) => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        goTo(diff > 0 ? current + 1 : current - 1);
      }
    }, { passive: true });

    goTo(0);
  });
});
