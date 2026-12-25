import gsap from 'gsap';

/**
 * Creates and manages the accessible full-screen lightbox viewer.
 * Supports keyboard navigation, touch swipe gestures, zoom inspection,
 * live favourite synchronization, and license-gated downloading.
 */
export function createLightbox({ isFavorite, onToggleFavorite, onToast }) {
  const el = document.getElementById('lightbox');
  const stage = document.getElementById('lightbox-stage');
  const img = document.getElementById('lightbox-img');
  const titleEl = document.getElementById('lightbox-title');
  const descEl = document.getElementById('lightbox-desc');
  const categoryEl = document.getElementById('lightbox-category');
  const counterEl = document.getElementById('lightbox-counter');
  const artistEl = document.getElementById('lightbox-artist');
  const licenseEl = document.getElementById('lightbox-license');
  const sourceLink = document.getElementById('lightbox-source-link');
  const favBtn = document.getElementById('lightbox-fav-btn');
  const zoomBtn = document.getElementById('lightbox-zoom-btn');
  const downloadBtn = document.getElementById('lightbox-download-btn');
  const closeBtn = document.getElementById('lightbox-close-btn');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  let currentItems = [];
  let currentIndex = 0;
  let isOpen = false;
  let isZoomed = false;
  let returnFocusEl = null;
  let touchStartX = 0;
  let touchStartY = 0;

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pad(num) {
    return String(num).padStart(2, '0');
  }

  function syncFavoriteButton(item) {
    const fav = isFavorite(item.id);
    favBtn.classList.toggle('is-favorited', fav);
    favBtn.setAttribute('aria-pressed', String(fav));
    favBtn.setAttribute(
      'aria-label',
      fav ? `Remove ${item.title} from favourites` : `Add ${item.title} to favourites`
    );
  }

  function setZoom(nextZoom) {
    isZoomed = nextZoom;
    img.classList.toggle('is-zoomed', isZoomed);
    zoomBtn.setAttribute('aria-pressed', String(isZoomed));
  }

  function renderCurrentItem(animateSlide = false) {
    const item = currentItems[currentIndex];
    if (!item) return;

    gsap.killTweensOf(img);
    setZoom(false);

    const updateDom = () => {
      img.src = item.src;
      img.alt = item.alt;
      titleEl.textContent = item.title;
      descEl.textContent = item.description;
      categoryEl.textContent = item.category;
      counterEl.textContent = `${pad(currentIndex + 1)} / ${pad(currentItems.length)}`;
      artistEl.textContent = `Creator: ${item.artist}`;
      licenseEl.textContent = `License: ${item.license} • ${item.source}`;
      sourceLink.href = item.sourceUrl;

      if (item.allowDownload) {
        downloadBtn.hidden = false;
        downloadBtn.href = item.src;
        downloadBtn.download = `${item.id}-${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`;
        downloadBtn.removeAttribute('aria-disabled');
      } else {
        downloadBtn.hidden = true;
        downloadBtn.setAttribute('aria-disabled', 'true');
      }

      syncFavoriteButton(item);

      const singleItem = currentItems.length <= 1;
      prevBtn.disabled = singleItem;
      nextBtn.disabled = singleItem;
      prevBtn.style.opacity = singleItem ? '0.35' : '';
      nextBtn.style.opacity = singleItem ? '0.35' : '';
    };

    if (!animateSlide || prefersReducedMotion()) {
      updateDom();
      return;
    }

    updateDom();
    gsap.fromTo(
      img,
      { opacity: 0.15, scale: 0.97 },
      { opacity: 1, scale: 1, duration: 0.26, ease: 'power3.out' }
    );
  }

  function open(items, index = 0, triggerEl = null) {
    if (!Array.isArray(items) || items.length === 0) return;

    currentItems = items;
    currentIndex = Math.max(0, Math.min(index, items.length - 1));
    returnFocusEl = triggerEl || document.activeElement;
    isOpen = true;

    gsap.killTweensOf(el);
    gsap.killTweensOf(img);

    renderCurrentItem(false);
    el.hidden = false;
    el.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    if (prefersReducedMotion()) {
      el.style.opacity = '1';
      closeBtn.focus();
      return;
    }

    gsap.fromTo(
      el,
      { opacity: 0 },
      { opacity: 1, duration: 0.24, ease: 'power2.out' }
    );
    gsap.fromTo(
      img,
      { opacity: 0, scale: 0.94, y: 12 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.32,
        ease: 'power3.out',
        onComplete: () => closeBtn.focus()
      }
    );
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    setZoom(false);
    gsap.killTweensOf(el);
    gsap.killTweensOf(img);
    el.classList.remove('is-open');
    el.style.opacity = '0';
    el.hidden = true;
    document.body.style.overflow = '';

    if (returnFocusEl && typeof returnFocusEl.focus === 'function') {
      returnFocusEl.focus();
    }
    returnFocusEl = null;
  }

  function next() {
    if (!isOpen || currentItems.length <= 1) return;
    currentIndex = (currentIndex + 1) % currentItems.length;
    renderCurrentItem(true);
  }

  function prev() {
    if (!isOpen || currentItems.length <= 1) return;
    currentIndex = (currentIndex - 1 + currentItems.length) % currentItems.length;
    renderCurrentItem(true);
  }

  function getFocusableElements() {
    return Array.from(
      el.querySelectorAll(
        'button:not([disabled]):not([hidden]), a[href]:not([hidden])'
      )
    ).filter((node) => node.offsetParent !== null);
  }

  function handleKeyDown(event) {
    if (!isOpen) return;

    if (event.key === 'Escape' || event.key === 'Esc' || event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      next();
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prev();
      return;
    }
    if (event.key === 'Tab') {
      const focusables = getFocusableElements();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  // Event wiring
  closeBtn.addEventListener('click', close);
  nextBtn.addEventListener('click', next);
  prevBtn.addEventListener('click', prev);
  zoomBtn.addEventListener('click', () => setZoom(!isZoomed));
  img.addEventListener('click', () => setZoom(!isZoomed));

  favBtn.addEventListener('click', () => {
    const item = currentItems[currentIndex];
    if (!item) return;
    const nextFav = onToggleFavorite(item.id);
    syncFavoriteButton(item);
    onToast(
      nextFav ? `Saved "${item.title}" to Favourites` : `Removed "${item.title}" from Favourites`
    );
  });

  downloadBtn.addEventListener('click', () => {
    const item = currentItems[currentIndex];
    if (item && item.allowDownload) {
      onToast(`Downloading "${item.title}" (${item.license})`);
    }
  });

  // Backdrop click closes lightbox
  el.addEventListener('click', (event) => {
    if (event.target === el || event.target === stage) {
      close();
    }
  });

  // Touch swipe navigation for mobile
  stage.addEventListener(
    'touchstart',
    (event) => {
      if (event.changedTouches.length !== 1) return;
      touchStartX = event.changedTouches[0].clientX;
      touchStartY = event.changedTouches[0].clientY;
    },
    { passive: true }
  );

  stage.addEventListener(
    'touchend',
    (event) => {
      if (!isOpen || event.changedTouches.length !== 1) return;
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;

      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) next();
        else prev();
      } else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.4) {
        close();
      }
    },
    { passive: true }
  );

  window.addEventListener('keydown', handleKeyDown, true);

  return {
    open,
    close,
    next,
    prev,
    isOpen: () => isOpen,
    syncCurrent: () => {
      const item = currentItems[currentIndex];
      if (isOpen && item) syncFavoriteButton(item);
    }
  };
}
