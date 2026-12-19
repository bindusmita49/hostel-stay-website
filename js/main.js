// ==========================================================================
// Hostel Stay — Main JavaScript
// ==========================================================================

document.addEventListener("DOMContentLoaded", function () {
  const yearElement = document.getElementById("current-year");
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // Mobile hamburger menu
  const toggleBtn = document.querySelector(".nav-toggle");
  const dropdown = document.getElementById("nav-dropdown");

  if (toggleBtn && dropdown) {
    function closeMenu() {
      toggleBtn.setAttribute("aria-expanded", "false");
      dropdown.hidden = true;
    }

    toggleBtn.addEventListener("click", function () {
      const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
      toggleBtn.setAttribute("aria-expanded", String(!isOpen));
      dropdown.hidden = isOpen;
    });

    dropdown.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeMenu();
      }
    });
  }

  // Active nav link highlight via IntersectionObserver
  const navLinks = document.querySelectorAll(".nav-band a");
  const sections = ["top", "about", "how-it-works", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if (navLinks.length && sections.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
          });
        }
      });
    }, { rootMargin: "-40% 0px -50% 0px" });

    sections.forEach(function (sec) { observer.observe(sec); });
  }

  // Expandable Coordinator / Chief Warden dialog
  const cards = document.querySelectorAll("#coordinators .person-card");
  let activeCard = null;
  let backdrop = null;
  let dialog = null;

  function closeDialog() {
    if (!dialog || !activeCard) return;
    const cardToRestore = activeCard;
    const rect = cardToRestore.getBoundingClientRect();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function cleanup() {
      if (dialog) dialog.remove();
      if (backdrop) backdrop.remove();
      dialog = null;
      backdrop = null;
      cardToRestore.style.visibility = "";
      document.body.style.overflow = "";
      cardToRestore.focus();
      activeCard = null;
    }

    if (reduced || typeof gsap === "undefined") {
      cleanup();
      return;
    }

    gsap.to(backdrop, { opacity: 0, duration: 0.3, ease: "power2.inOut" });
    gsap.to(dialog, {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      duration: 0.4,
      ease: "power2.inOut",
      onComplete: cleanup
    });
  }

  function openDialog(card) {
    if (dialog) return;
    activeCard = card;
    const rect = card.getBoundingClientRect();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    backdrop = document.createElement("div");
    backdrop.className = "person-backdrop";
    backdrop.addEventListener("click", closeDialog);

    dialog = document.createElement("div");
    dialog.className = "person-dialog";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "person-dialog-name");

    const chiefBadge = card.dataset.chief === "true"
      ? '<span class="chief-pill" style="position:static;display:inline-block;margin-bottom:0.5rem;">Chief Warden</span>'
      : "";

    dialog.innerHTML =
      '<button type="button" class="person-dialog-close" aria-label="Close details">&times;</button>' +
      chiefBadge +
      '<div class="person-dialog-header">' +
        '<div class="person-dialog-avatar" aria-hidden="true">' + (card.dataset.initials || "") + '</div>' +
        '<div>' +
          '<h3 id="person-dialog-name" class="person-dialog-name">' + (card.dataset.name || "") + '</h3>' +
          '<p class="person-role" style="margin-bottom:0;">' + (card.dataset.role || "") + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="person-dialog-details">' +
        '<hr class="person-dialog-rule">' +
        '<div class="person-dialog-grid">' +
          '<div><span class="detail-label">Hostel / block</span><span class="detail-value">' + (card.dataset.block || "") + '</span></div>' +
          '<div><span class="detail-label">Phone</span><span class="detail-value">' + (card.dataset.phone || "") + '</span></div>' +
          '<div><span class="detail-label">Email</span><span class="detail-value">' + (card.dataset.email || "") + '</span></div>' +
          '<div><span class="detail-label">Available</span><span class="detail-value">' + (card.dataset.hours || "") + '</span></div>' +
          '<div><span class="detail-label">Room / office</span><span class="detail-value">' + (card.dataset.office || "") + '</span></div>' +
        '</div>' +
        '<p class="person-dialog-ask"><strong>Ask about:</strong> ' + (card.dataset.ask || "") + '</p>' +
      '</div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(dialog);
    card.style.visibility = "hidden";
    document.body.style.overflow = "hidden";

    const closeBtn = dialog.querySelector(".person-dialog-close");
    closeBtn.addEventListener("click", closeDialog);
    closeBtn.focus();

    const targetWidth = Math.min(560, window.innerWidth * 0.92);
    const details = dialog.querySelector(".person-dialog-details");

    if (reduced || typeof gsap === "undefined") {
      dialog.style.width = targetWidth + "px";
      dialog.style.left = "50%";
      dialog.style.top = "50%";
      dialog.style.transform = "translate(-50%, -50%)";
      return;
    }

    // Measure final height offscreen, then animate from card's rect to window centre
    dialog.style.width = targetWidth + "px";
    dialog.style.height = "auto";
    const targetHeight = Math.min(dialog.offsetHeight, window.innerHeight * 0.9);
    const targetLeft = (window.innerWidth - targetWidth) / 2;
    const targetTop = (window.innerHeight - targetHeight) / 2;

    gsap.set(backdrop, { opacity: 0 });
    gsap.to(backdrop, { opacity: 1, duration: 0.3, ease: "power2.out" });

    gsap.set(details, { opacity: 0 });
    gsap.fromTo(dialog, {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      rotation: 0
    }, {
      top: targetTop,
      left: targetLeft,
      width: targetWidth,
      height: targetHeight,
      duration: 0.55,
      ease: "power3.out"
    });
    gsap.to(details, { opacity: 1, duration: 0.3, delay: 0.25, ease: "power2.out" });
  }

  cards.forEach(function (card) {
    card.addEventListener("click", function () { openDialog(card); });
  });

  window.addEventListener("keydown", function (e) {
    if (!dialog) return;
    if (e.key === "Escape") {
      closeDialog();
    } else if (e.key === "Tab") {
      const focusable = dialog.querySelectorAll("button, [href], [tabindex]:not([tabindex='-1'])");
      if (focusable.length) {
        e.preventDefault();
        focusable[0].focus();
      }
    }
  });

  window.addEventListener("resize", function () {
    if (dialog) closeDialog();
  });
});
