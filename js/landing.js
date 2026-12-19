// ==========================================================================
// Hostel Stay — Landing (Splash) Sequence
// ==========================================================================

const LOGO_FADE_IN = 1000;  // ms the logo takes to ease in
const TEXT_HOLD    = 2000;  // ms everything stays on screen before the slide up
const SHOW_ONCE_PER_SESSION = false;

document.addEventListener("DOMContentLoaded", function () {
  const landing = document.getElementById("landing");
  const home = document.getElementById("home");
  if (!landing || !home) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Check if we already showed the splash in this session
  let alreadyShown = false;
  if (SHOW_ONCE_PER_SESSION) {
    try {
      alreadyShown = sessionStorage.getItem("hostelStaySplashShown") === "1";
    } catch (e) {
      alreadyShown = false;
    }
  }

  // Helper to remove splash and unlock the home page immediately
  function hideSplashImmediately() {
    landing.style.display = "none";
    document.body.classList.remove("splash-active");
    window.dispatchEvent(new CustomEvent("hostelstay:home-ready"));
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
  }

  // Bypass splash if reduced motion is on, GSAP is missing, or already shown
  if (prefersReducedMotion || alreadyShown || typeof gsap === "undefined") {
    hideSplashImmediately();
    return;
  }

  // Lock body scroll while splash is visible
  document.body.classList.add("splash-active");

  if (SHOW_ONCE_PER_SESSION) {
    try {
      sessionStorage.setItem("hostelStaySplashShown", "1");
    } catch (e) {
      // Ignore storage errors
    }
  }

  // Subtle idle motion: leaves sway slowly, sparkles twinkle softly
  gsap.to(".idle-sway", {
    rotation: 1.5,
    duration: 3.5,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
    transformOrigin: "center center"
  });

  gsap.to(".idle-twinkle", {
    opacity: 0.35,
    scale: 0.85,
    duration: 2.4,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
    stagger: 0.6
  });

  let hasSlidUp = false;

  // Step 4 & 5: Slide #landing up to reveal #home, then clean up
  function slideUpAndReveal() {
    if (hasSlidUp) return;
    hasSlidUp = true;
    tl.kill();

    const exitTl = gsap.timeline({
      onComplete: function () {
        landing.style.display = "none";
        document.body.classList.remove("splash-active");
        window.scrollTo(0, 0);
        if (typeof ScrollTrigger !== "undefined") {
          ScrollTrigger.refresh();
        }
      }
    });

    exitTl.to(landing, {
      yPercent: -100,
      duration: 1.1,
      ease: "power3.inOut"
    }, 0);

    // Fire home-ready when #landing slide-up is ~50% done
    exitTl.call(function () {
      window.dispatchEvent(new CustomEvent("hostelstay:home-ready"));
    }, null, 0.55);

    exitTl.fromTo(home, {
      scale: 0.98,
      opacity: 0.85
    }, {
      scale: 1,
      opacity: 1,
      duration: 1.1,
      ease: "power3.inOut",
      clearProps: "transform"
    }, 0);
  }

  // Main GSAP Timeline
  const tl = gsap.timeline();

  // Step 1 (0s): Logo fades in and rises 12px over LOGO_FADE_IN ms
  tl.fromTo(".landing-logo", {
    y: 12,
    opacity: 0
  }, {
    y: 0,
    opacity: 1,
    duration: LOGO_FADE_IN / 1000,
    ease: "power2.out"
  }, 0);

  // Step 2 (0.6s): Title and top-right I&E Cell logo fade in and rise 10px together (0.8s, power2.out)
  tl.fromTo([".landing-title-splash", ".landing-ie-logo"], {
    y: 10,
    opacity: 0
  }, {
    y: 0,
    opacity: 1,
    duration: 0.8,
    ease: "power2.out"
  }, 0.6);

  // Step 2 (+0.2s): Sub text fades in and rises 10px (0.8s, power2.out)
  tl.fromTo(".landing-sub-splash", {
    y: 10,
    opacity: 0
  }, {
    y: 0,
    opacity: 1,
    duration: 0.8,
    ease: "power2.out"
  }, 0.8);

  // Step 3: Hold for TEXT_HOLD after sub text is fully visible, then Step 4: Slide up
  tl.call(slideUpAndReveal, null, "+=" + (TEXT_HOLD / 1000));

  // Skip on any click, tap, key press, or Escape key
  const skipBtn = document.getElementById("landing-skip");
  if (skipBtn) {
    skipBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      slideUpAndReveal();
    });
  }

  landing.addEventListener("click", slideUpAndReveal);
  window.addEventListener("keydown", function () {
    slideUpAndReveal();
  }, { once: true });
});
