(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  
    const progressBar = document.querySelector(".scroll-progress");
    const heroParallax = document.getElementById("heroParallax");
    const navToggle = document.getElementById("navToggle");
    const siteNav = document.getElementById("siteNav");
  
    // Mobile navigation toggle
    if (navToggle && siteNav) {
      navToggle.addEventListener("click", () => {
        const isOpen = siteNav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
      });
  
      siteNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          siteNav.classList.remove("is-open");
          navToggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  
    let ticking = false;
  
    function updateScrollEffects() {
      ticking = false;
  
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
  
      if (progressBar) {
        progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
  
      if (!prefersReducedMotion && heroParallax) {
        const y = window.scrollY;
        if (y < window.innerHeight * 1.1) {
          const offset = Math.min(48, y * 0.14);
          const opacity = Math.max(0.25, 1 - y / (window.innerHeight * 0.95));
          heroParallax.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
          heroParallax.style.opacity = opacity.toFixed(3);
        }
      }
    }
  
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateScrollEffects);
          ticking = true;
        }
      },
      { passive: true }
    );
  
    updateScrollEffects();
  })();