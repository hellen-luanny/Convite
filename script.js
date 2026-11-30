(() => {
  "use strict";

  // Envelope page: animate first, then open the independent book page.
  const envelope = document.getElementById("open-envelope");
  if (envelope) {
    let opening = false;
    envelope.addEventListener("click", () => {
      if (opening) return;
      opening = true;
      envelope.classList.add("is-opening");
      const hint = document.getElementById("open-hint");
      if (hint) hint.textContent = "Preparando uma página especial…";
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.setTimeout(() => {
        window.location.href = "livro.html";
      }, reducedMotion ? 250 : 1450);
    });
  }

  // Hide image placeholders when the supplied file is missing; show the image when it loads.
  document.querySelectorAll(".photo-slot").forEach((img) => {
    const placeholder = img.parentElement.querySelector(".photo-placeholder");
    const showImage = () => {
      img.classList.add("is-loaded");
      if (placeholder) placeholder.classList.add("is-hidden");
    };
    img.addEventListener("load", showImage);
    img.addEventListener("error", () => {
      img.classList.remove("is-loaded");
      if (placeholder) placeholder.classList.remove("is-hidden");
    });
    if (img.complete && img.naturalWidth > 0) showImage();
  });

  // Mobile navigation.
  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }));
  }

  // Gallery lightbox.
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxClose = document.getElementById("lightbox-close");
  let previousFocus = null;
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImage.removeAttribute("src");
    document.body.style.overflow = "";
    if (previousFocus) previousFocus.focus();
  }
  document.querySelectorAll("[data-lightbox]").forEach((card) => {
    card.addEventListener("click", () => {
      const image = card.querySelector("img");
      const source = image && image.currentSrc;
      if (!source || !image || !image.classList.contains("is-loaded")) {
        showToast("Adicione o link dessa fotografia no livro.html.");
        return;
      }
      previousFocus = card;
      lightboxImage.src = source;
      lightboxImage.alt = image.alt || "Fotografia da formatura";
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      lightboxClose.focus();
    });
  });
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });

  // Share: native share when available, otherwise copy the current URL.
  const shareButton = document.getElementById("share-button");
  if (shareButton) {
    shareButton.addEventListener("click", async () => {
      const shareData = {
        title: "Hellen | Formatura 2026",
        text: "Um convite especial para celebrar a formatura de Hellen.",
        url: window.location.href
      };
      try {
        if (navigator.share) {
          await navigator.share(shareData);
        } else if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(shareData.url);
          showToast("Link copiado para compartilhar!");
        } else {
          fallbackCopy(shareData.url);
        }
      } catch (error) {
        if (error && error.name !== "AbortError") showToast("Não foi possível compartilhar agora.");
      }
    });
  }

  function fallbackCopy(value) {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch (_) { copied = false; }
    field.remove();
    showToast(copied ? "Link copiado para compartilhar!" : "Copie o endereço do navegador para compartilhar.");
  }

  let toastTimer;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
  }
})();
