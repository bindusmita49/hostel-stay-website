// ==========================================================================
// Hostel Stay — Scroll & Drop-In Motion (GSAP + ScrollTrigger)
// ==========================================================================

const SWAP_AT = 120; // px of scroll where the logo has reached its smallest size

document.addEventListener("DOMContentLoaded", function () {
  const header = document.querySelector(".site-header");
  const brandText = document.querySelector(".brand-text");
  const brandIe = document.querySelector(".brand-ie");

  // Keep .is-compact, aria-hidden, and inert in sync
  function syncHeaderState(isCompact) {
    if (!header) return;
    header.classList.toggle("is-compact", isCompact);
    header.classList.toggle("is-scrolled", isCompact);

    if (brandText) {
      if (isCompact) {
        brandText.setAttribute("aria-hidden", "true");
        brandText.setAttribute("inert", "");
      } else {
        brandText.removeAttribute("aria-hidden");
        brandText.removeAttribute("inert");
      }
    }

    if (brandIe) {
      if (isCompact) {
        brandIe.removeAttribute("aria-hidden");
        brandIe.removeAttribute("inert");
      } else {
        brandIe.setAttribute("aria-hidden", "true");
        brandIe.setAttribute("inert", "");
      }
    }
  }

  // Always run the header swap even under prefers-reduced-motion
  syncHeaderState(window.scrollY >= SWAP_AT);

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
    window.addEventListener("scroll", function () {
      syncHeaderState(window.scrollY >= SWAP_AT);
    }, { passive: true });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const isMobile = window.innerWidth < 768;
  const navbar = header;
  const navBand = document.querySelector(".nav-band");

  // ------------------------------------------------------------------------
  // 1. Reusable dropBounce(el, { delay, rotate, amp })
  //    Drops an element from behind the navy band with two natural bounces.
  // ------------------------------------------------------------------------
  function dropBounce(el, opts) {
    if (!el) return null;
    const delay = (opts && opts.delay) || 0;
    const rotate = (opts && opts.rotate) || 0;
    const amp = (opts && opts.amp !== undefined) ? opts.amp : 1;

    const startY = -(el.getBoundingClientRect().bottom) - 20;

    gsap.set(el, { y: startY, rotation: -5, opacity: 1 });

    const tl = gsap.timeline({ delay: delay });

    // 1. Fall to y 0 + quick impact squash
    tl.to(el, { y: 0, rotation: 2.5, duration: 0.6, ease: "power2.in" })
      .to(el, { scaleY: 0.96, duration: 0.04, ease: "power1.out" })
      .to(el, { scaleY: 1, duration: 0.04, ease: "power1.in" });

    // 2. Bounce 1
    tl.to(el, { y: -36 * amp, rotation: -1.5, duration: 0.26, ease: "power2.out" })
      .to(el, { y: 0, duration: 0.22, ease: "power2.in" });

    // 3. Bounce 2
    tl.to(el, { y: -12 * amp, rotation: 0.6, duration: 0.16, ease: "power2.out" })
      .to(el, { y: 0, duration: 0.14, ease: "power2.in" });

    // 4. Settle
    tl.to(el, { y: 0, rotation: rotate, duration: 0.12, ease: "power1.out" });

    return tl;
  }

  // ------------------------------------------------------------------------
  // 2. Hero Drop-In (plays once when splash fires hostelstay:home-ready)
  // ------------------------------------------------------------------------
  const backCard = document.querySelector(".photo-card-back");
  const frontCard = document.querySelector(".photo-card-front");
  const heroDownload = document.querySelector(".hero-download");

  // Hide navbar & hero cards initially so they don't flash
  if (navBand) gsap.set(navBand, { autoAlpha: 0 });
  [backCard, frontCard, heroDownload].forEach(function (el) {
    if (el) gsap.set(el, { opacity: 0 });
  });

  let heroPlayed = false;
  function playHeroDrop() {
    if (heroPlayed) return;
    heroPlayed = true;
    gsap.set("#home", { clearProps: "transform,filter,opacity" });
    if (navBand) {
      const startX = window.innerWidth - navBand.getBoundingClientRect().left;
      gsap.fromTo(navBand, {
        x: startX,
        autoAlpha: 1
      }, {
        x: 0,
        duration: 0.9,
        ease: "power3.out",
        clearProps: "transform"
      });
    }
    dropBounce(backCard, { delay: 0.2, rotate: 0, amp: 1 });
    dropBounce(frontCard, { delay: 0.5, rotate: 0, amp: 1 });
    if (heroDownload) {
      gsap.fromTo(heroDownload, {
        y: 16,
        opacity: 0
      }, {
        y: 0,
        opacity: 1,
        duration: 0.5,
        delay: 2.1,
        ease: "power2.out"
      });
    }
  }

  // Divider bar slides right as the page scrolls past the hero
  const dividerBar = document.querySelector(".divider-bar");
  if (dividerBar && document.querySelector(".hero")) {
    gsap.to(dividerBar, {
      x: function () { return window.innerWidth * 0.4 - 2 * (window.innerWidth * 0.04); },
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 0.6,
        invalidateOnRefresh: true
      }
    });
  }

  if (document.getElementById("landing")) {
    window.addEventListener("hostelstay:home-ready", playHeroDrop, { once: true });
  } else {
    playHeroDrop();
  }

  // ------------------------------------------------------------------------
  // 3. Header shrink (0 to SWAP_AT) & brand swap at SWAP_AT
  // ------------------------------------------------------------------------
  if (header) {
    ScrollTrigger.create({
      start: SWAP_AT + "px top",
      end: "max",
      onToggle: function (self) {
        syncHeaderState(self.isActive);
      }
    });
  }

  // ------------------------------------------------------------------------
  // 4. Hero Parallax (scrub)
  // ------------------------------------------------------------------------
  const heroSection = document.querySelector(".hero");
  const heroCopy = document.querySelector(".hero-copy");
  const distScale = isMobile ? 0.5 : 1;

  if (heroSection) {
    if (backCard) {
      gsap.to(backCard, {
        y: -40 * distScale,
        ease: "none",
        scrollTrigger: { trigger: heroSection, start: "top top", end: "bottom top", scrub: true }
      });
    }
    if (frontCard) {
      gsap.to(frontCard, {
        y: -80 * distScale,
        ease: "none",
        scrollTrigger: { trigger: heroSection, start: "top top", end: "bottom top", scrub: true }
      });
    }
    if (heroCopy) {
      gsap.to(heroCopy, {
        y: -20 * distScale,
        opacity: 0.6,
        ease: "none",
        scrollTrigger: { trigger: heroSection, start: "top top", end: "bottom top", scrub: true }
      });
    }
  }

  // ------------------------------------------------------------------------
  // 5. How it works: Phone tilt + Step slides + Screen swap
  // ------------------------------------------------------------------------
  const phoneFrame = document.querySelector(".phone-frame");
  const howSection = document.getElementById("how-it-works");
  const badgeEl = document.getElementById("phone-step-badge");
  const titleEl = document.getElementById("phone-step-title");
  const textEl = document.getElementById("phone-step-text");
  const steps = gsap.utils.toArray(".story-step");

  if (phoneFrame && howSection && !isMobile) {
    gsap.fromTo(phoneFrame, {
      rotateY: -6,
      y: -12
    }, {
      rotateY: 6,
      y: 12,
      ease: "none",
      scrollTrigger: { trigger: howSection, start: "top bottom", end: "bottom top", scrub: true }
    });
  }

  function activateStep(activeStep) {
    if (!activeStep) return;
    steps.forEach(function (s) { s.classList.remove("is-active"); });
    activeStep.classList.add("is-active");
    if (badgeEl) badgeEl.textContent = activeStep.dataset.step || "";
    if (titleEl) titleEl.textContent = activeStep.dataset.title || "";
    if (textEl) textEl.textContent = activeStep.dataset.text || "";
  }

  steps.forEach(function (step, i) {
    const fromX = (i % 2 === 0 ? -30 : 30) * distScale;
    gsap.from(step, {
      x: fromX,
      rotation: 2,
      opacity: 0,
      duration: 0.6,
      ease: "power2.out",
      scrollTrigger: { trigger: step, start: "top 85%", once: true }
    });

    ScrollTrigger.create({
      trigger: step,
      start: "top 55%",
      end: "bottom 55%",
      onEnter: function () { activateStep(step); },
      onEnterBack: function () { activateStep(step); }
    });
  });

  // ------------------------------------------------------------------------
  // 5b. Navbar Download button expands while #how-it-works is in view
  // ------------------------------------------------------------------------
  const navDownloadBtn = document.querySelector(".nav-band .btn-download-icon");
  let navDownloadTrigger = null;

  if (navDownloadBtn && howSection) {
    navDownloadTrigger = ScrollTrigger.create({
      trigger: howSection,
      start: "top 60%",
      end: "bottom 40%",
      onToggle: function (self) {
        navDownloadBtn.classList.toggle("is-expanded", self.isActive);
      }
    });
    navDownloadBtn.classList.toggle("is-expanded", navDownloadTrigger.isActive);
  }

  // ------------------------------------------------------------------------
  // 6. About section: Photo dropBounce + Role pills + Sticker stamp
  // ------------------------------------------------------------------------
  const aboutPhoto = document.querySelector(".about-photo-frame");
  if (aboutPhoto) {
    gsap.set(aboutPhoto, { opacity: 0 });
    ScrollTrigger.create({
      trigger: aboutPhoto,
      start: "top 75%",
      once: true,
      onEnter: function () { dropBounce(aboutPhoto, { delay: 0, rotate: 0, amp: 1 }); }
    });
  }

  const rolePills = gsap.utils.toArray(".role-pill");
  if (rolePills.length) {
    gsap.from(rolePills, {
      scale: 0.85,
      opacity: 0,
      duration: 0.4,
      stagger: 0.08,
      ease: "back.out(1.4)",
      scrollTrigger: { trigger: ".role-pills", start: "top 85%", once: true }
    });
  }

  const sticker = document.querySelector(".sticker-badge");
  if (sticker) {
    gsap.fromTo(sticker, {
      scale: 1.8,
      rotation: -14,
      opacity: 0
    }, {
      scale: 1,
      rotation: -4,
      opacity: 1,
      duration: 0.4,
      ease: "back.out(1.7)",
      scrollTrigger: { trigger: sticker, start: "top 85%", once: true }
    });
  }

  // ------------------------------------------------------------------------
  // 7. Coordinators & Chief Warden cards: smooth fade and rise
  // ------------------------------------------------------------------------
  const personCards = gsap.utils.toArray("#coordinators .person-card");
  if (personCards.length) {
    gsap.from(personCards, {
      opacity: 0,
      y: 24,
      duration: 0.6,
      ease: "power2.out",
      stagger: 0.1,
      scrollTrigger: {
        trigger: "#coordinators",
        start: "top 85%",
        once: true
      }
    });
  }

  // ------------------------------------------------------------------------
  // 8. Footer: rises 30px into place
  // ------------------------------------------------------------------------
  const footer = document.querySelector(".site-footer");
  if (footer) {
    gsap.from(footer, {
      y: 30 * distScale,
      opacity: 0,
      duration: 0.6,
      ease: "power2.out",
      scrollTrigger: { trigger: footer, start: "top 95%", once: true }
    });
  }

  // Refresh ScrollTrigger after all images finish loading
  window.addEventListener("load", function () {
    ScrollTrigger.refresh();
    syncHeaderState(window.scrollY >= SWAP_AT);
    if (navDownloadBtn && navDownloadTrigger) {
      navDownloadBtn.classList.toggle("is-expanded", navDownloadTrigger.isActive);
    }
  });
});
