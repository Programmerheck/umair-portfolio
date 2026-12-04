/* ==========================================================================
   Umair Ahmad — Portfolio interactions
   ========================================================================== */

(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ----------------------------------------------------------------------
     Loader
  ---------------------------------------------------------------------- */
  const loader = document.getElementById("loader");
  const loaderBar = document.getElementById("loaderBar");
  const loaderPct = document.getElementById("loaderPct");
  let loaderDone = false;
  let loaderProgress = 0;

  const loaderTick = window.setInterval(() => {
    if (loaderDone) return;
    loaderProgress = Math.min(loaderProgress + Math.random() * 16 + 4, 92);
    if (loaderBar) loaderBar.style.width = loaderProgress + "%";
    if (loaderPct) loaderPct.textContent = Math.round(loaderProgress) + "%";
  }, 120);

  function finishLoading() {
    if (loaderDone) return;
    loaderDone = true;
    window.clearInterval(loaderTick);

    if (loaderBar) loaderBar.style.width = "100%";
    if (loaderPct) loaderPct.textContent = "100%";

    window.setTimeout(() => {
      if (loader) loader.classList.add("is-done");
      document.body.classList.remove("is-loading");
      document.body.classList.add("is-ready");
      startReveals();
      startCounters();
      window.setTimeout(() => loader?.remove(), 900);
    }, 320);
  }

  if (document.readyState === "complete") {
    window.setTimeout(finishLoading, 500);
  } else {
    window.addEventListener("load", () => window.setTimeout(finishLoading, 450));
    // Fallback: never hold the page hostage to a slow asset.
    window.setTimeout(finishLoading, 2800);
  }

  /* ----------------------------------------------------------------------
     Custom cursor
  ---------------------------------------------------------------------- */
  if (finePointer) {
    const cursor = document.getElementById("cursor");
    const dot = cursor?.querySelector(".cursor__dot");
    const ring = cursor?.querySelector(".cursor__ring");

    if (cursor && dot && ring) {
      document.body.classList.add("has-cursor");
      let mouseX = window.innerWidth / 2;
      let mouseY = window.innerHeight / 2;
      let ringX = mouseX;
      let ringY = mouseY;

      window.addEventListener(
        "mousemove",
        (e) => {
          mouseX = e.clientX;
          mouseY = e.clientY;
          dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
        },
        { passive: true }
      );

      const loop = () => {
        ringX += (mouseX - ringX) * 0.16;
        ringY += (mouseY - ringY) * 0.16;
        ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
        window.requestAnimationFrame(loop);
      };
      window.requestAnimationFrame(loop);

      document.addEventListener(
        "mouseover",
        (e) => {
          const target = e.target.closest("a, button, .project, [data-tilt], .more-item");
          cursor.classList.toggle("is-hover", Boolean(target));
        },
        { passive: true }
      );

      document.addEventListener("mousedown", () => cursor.classList.add("is-down"));
      document.addEventListener("mouseup", () => cursor.classList.remove("is-down"));
      document.addEventListener("mouseleave", () => {
        cursor.style.opacity = "0";
      });
      document.addEventListener("mouseenter", () => {
        cursor.style.opacity = "";
      });
    }
  }

  /* ----------------------------------------------------------------------
     Navigation, scroll progress & active section
  ---------------------------------------------------------------------- */
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const progress = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll(".nav__link"));

  let scrollTicking = false;

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("is-scrolled", y > 24);

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min((y / max) * 100, 100) : 0;
      progress.style.width = pct.toFixed(2) + "%";
    }
    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  onScroll();

  function closeMenu() {
    if (!nav) return;
    nav.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
    navToggle?.setAttribute("aria-label", "Open menu");
  }

  if (navToggle) {
    navToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });
  }

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (e) => {
    if (nav && !nav.contains(e.target)) closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1000) closeMenu();
  });

  // Highlight the section currently in view.
  const sections = Array.from(document.querySelectorAll("section[id]"));
  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            const active = link.getAttribute("href") === "#" + id;
            link.classList.toggle("is-active", active);
          });
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  /* ----------------------------------------------------------------------
     Reveal on scroll
  ---------------------------------------------------------------------- */
  let revealObserver = null;

  function startReveals() {
    const items = Array.from(document.querySelectorAll(".reveal"));
    if (!items.length) return;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    items.forEach((el) => {
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
      const index = Math.max(siblings.indexOf(el), 0);
      el.style.setProperty("--delay", Math.min(index * 70, 350) + "ms");
      revealObserver.observe(el);
    });
  }

  /* ----------------------------------------------------------------------
     Animated counters
  ---------------------------------------------------------------------- */
  let countersStarted = false;

  function runCounters() {
    if (countersStarted) return;
    countersStarted = true;

    document.querySelectorAll(".stat__num").forEach((el) => {
      const target = parseInt(el.dataset.count || "0", 10);
      if (prefersReduced) {
        el.textContent = String(target);
        return;
      }
      el.textContent = "0";
      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(target * eased));
        if (t < 1) window.requestAnimationFrame(tick);
        else el.textContent = String(target);
      }
      window.requestAnimationFrame(tick);
    });
  }

  function startCounters() {
    const stats = document.querySelector(".stats");
    if (!stats) return;

    if (!("IntersectionObserver" in window)) {
      runCounters();
      return;
    }

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounters();
          observer.disconnect();
        });
      },
      { threshold: 0.3 }
    );
    counterObserver.observe(stats);
  }

  /* ----------------------------------------------------------------------
     Tilt effect on the portrait
  ---------------------------------------------------------------------- */
  if (finePointer && !prefersReduced) {
    const stage = document.querySelector("[data-tilt]");
    if (stage) {
      stage.addEventListener("pointermove", (e) => {
        const rect = stage.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        stage.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(
          2
        )}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
      });

      stage.addEventListener("pointerleave", () => {
        stage.style.transform = "";
      });
    }
  }

  /* ----------------------------------------------------------------------
     Magnetic buttons
  ---------------------------------------------------------------------- */
  if (finePointer && !prefersReduced) {
    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${(x * 0.12).toFixed(2)}px, ${(
          y * 0.18 -
          3
        ).toFixed(2)}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ----------------------------------------------------------------------
     Copy email + toast
  ---------------------------------------------------------------------- */
  const copyBtn = document.getElementById("copyEmail");
  const toast = document.getElementById("toast");
  let toastTimer = null;
  let copyTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2100);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    }
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const ok = await copyText(copyBtn.dataset.email || "umairjalali123@gmail.com");
      if (!ok) {
        showToast("Copy failed — email: umairjalali123@gmail.com");
        return;
      }
      copyBtn.classList.add("is-copied");
      showToast("Email copied to clipboard");
      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => copyBtn.classList.remove("is-copied"), 1600);
    });
  }

  /* ----------------------------------------------------------------------
     Footer year
  ---------------------------------------------------------------------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
