import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDownRight,
  ArrowUp,
  ArrowUpDown,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Heart,
  HeartOff,
  ImageOff,
  Layers,
  LayoutGrid,
  Maximize2,
  Menu,
  Search,
  SearchX,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
  ZoomIn
} from 'lucide';
import { createIcons } from 'lucide';

import { FALLBACK_IMAGE_URI, GALLERY_ITEMS } from './gallery-data.js';
import { loadFavorites, toggleFavorite } from './favorites.js';
import { computeCounts, filterItems, sortItems } from './filters.js';
import { createGalleryRenderer } from './gallery.js';
import { createLightbox } from './lightbox.js';
import { initHeroScene } from './three-scene.js';

gsap.registerPlugin(ScrollTrigger);

const LUCIDE_ICONS = {
  ArrowDownRight,
  ArrowUp,
  ArrowUpDown,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Heart,
  HeartOff,
  ImageOff,
  Layers,
  LayoutGrid,
  Maximize2,
  Menu,
  Search,
  SearchX,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
  ZoomIn
};

function refreshIcons(root = document) {
  createIcons({ icons: LUCIDE_ICONS, nameAttr: 'data-lucide', root });
}

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  refreshIcons(document);

  // Application State
  const validIds = new Set(GALLERY_ITEMS.map((item) => item.id));
  const state = {
    category: 'All',
    searchQuery: '',
    sortMode: 'newest',
    favoritesOnly: false,
    favoriteIds: loadFavorites(validIds)
  };

  let currentVisibleItems = [...GALLERY_ITEMS];

  // DOM References
  const siteHeader = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  const cursorAura = document.getElementById('cursor-aura');
  const navLinks = document.querySelectorAll('.nav-link[data-nav-target]');
  const navFavBtn = document.getElementById('nav-favorites-btn');
  const navFavCount = document.getElementById('nav-fav-count');
  const mobileFavCount = document.getElementById('mobile-fav-count');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileFavLink = document.getElementById('mobile-favorites-link');
  const heroSection = document.getElementById('hero');
  const heroCanvasWrap = document.getElementById('hero-canvas-wrap');
  const heroFallbackCards = document.getElementById('hero-fallback-cards');
  const heroEngineLabel = document.getElementById('hero-engine-label');
  const hero3dPill = document.getElementById('hero-3d-pill');
  const hero3dStatus = document.getElementById('hero-3d-status');
  const heroFavBtn = document.getElementById('hero-fav-btn');
  const heroTotalCount = document.getElementById('hero-total-count');
  const searchBox = document.getElementById('search-box');
  const searchInput = document.getElementById('search-input');
  const searchClearBtn = document.getElementById('search-clear');
  const sortSelect = document.getElementById('sort-select');
  const backToTopBtn = document.getElementById('back-to-top');
  const toastRegion = document.getElementById('toast-region');
  const creditsList = document.getElementById('footer-credits-list');

  if (heroTotalCount) {
    heroTotalCount.textContent = String(GALLERY_ITEMS.length).padStart(2, '0');
  }

  // Toast Feedback Helper
  let toastTimer = null;
  function showToast(message) {
    if (!toastRegion) return;
    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.innerHTML = `<i data-lucide="sparkles" aria-hidden="true"></i><span></span>`;
    toast.querySelector('span').textContent = message;
    toastRegion.replaceChildren(toast);
    refreshIcons(toastRegion);

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.remove();
    }, 2600);
  }

  // Sync Topbar & Mobile Drawer Favourite Counters
  function syncFavoriteBadges() {
    const count = String(state.favoriteIds.size);
    navFavCount.textContent = count;
    mobileFavCount.textContent = count;
    navFavBtn.classList.toggle('is-active', state.favoritesOnly);
    navFavBtn.setAttribute('aria-pressed', String(state.favoritesOnly));
  }

  // Lightbox Controller
  const lightbox = createLightbox({
    isFavorite: (id) => state.favoriteIds.has(id),
    onToggleFavorite: (id) => handleToggleFavorite(id, { fromLightbox: true }),
    onToast: showToast
  });

  // Gallery Renderer Controller
  const gallery = createGalleryRenderer({
    fallbackSrc: FALLBACK_IMAGE_URI,
    isFavorite: (id) => state.favoriteIds.has(id),
    onToggleFavorite: (id) => handleToggleFavorite(id),
    onSelectCategory: (category) => {
      state.favoritesOnly = false;
      state.category = category;
      updateGalleryView();
    },
    onSelectFavoritesFilter: () => {
      state.favoritesOnly = !state.favoritesOnly;
      updateGalleryView();
    },
    onOpenLightbox: (items, index, triggerEl) => {
      lightbox.open(items, index, triggerEl);
    },
    onResetFilters: () => {
      state.category = 'All';
      state.favoritesOnly = false;
      state.searchQuery = '';
      searchInput.value = '';
      searchBox.classList.remove('has-value');
      updateGalleryView();
    },
    refreshIcons
  });

  function handleToggleFavorite(id, { fromLightbox = false } = {}) {
    const nextState = toggleFavorite(id, state.favoriteIds);
    syncFavoriteBadges();

    if (state.favoritesOnly) {
      updateGalleryView();
    } else {
      const counts = computeCounts(GALLERY_ITEMS, state);
      gallery.renderCategoryTabs({
        activeCategory: state.category,
        favoritesOnly: state.favoritesOnly,
        counts
      });
      gallery.syncFavoriteCards(state.favoriteIds);
    }

    if (!fromLightbox) {
      const item = GALLERY_ITEMS.find((entry) => entry.id === id);
      if (item) {
        showToast(
          nextState
            ? `Saved "${item.title}" to Favourites`
            : `Removed "${item.title}" from Favourites`
        );
      }
    } else {
      lightbox.syncCurrent();
    }

    return nextState;
  }

  function updateGalleryView() {
    const counts = computeCounts(GALLERY_ITEMS, state);
    const filtered = filterItems(GALLERY_ITEMS, state);
    currentVisibleItems = sortItems(filtered, state.sortMode);

    syncFavoriteBadges();
    gallery.renderCategoryTabs({
      activeCategory: state.category,
      favoritesOnly: state.favoritesOnly,
      counts
    });
    gallery.renderGrid(currentVisibleItems, GALLERY_ITEMS.length, {
      favoritesOnly: state.favoritesOnly,
      activeCategory: state.category,
      searchQuery: state.searchQuery
    });
  }

  // Initial Gallery & Credits Render
  updateGalleryView();

  if (creditsList) {
    const frag = document.createDocumentFragment();
    GALLERY_ITEMS.forEach((item) => {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = item.sourceUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = item.source;
      li.append(`${item.title} — ${item.artist} (${item.license}) · `, link);
      frag.appendChild(li);
    });
    creditsList.replaceChildren(frag);
  }

  // Populate Fallback Hero Cards (shown automatically if WebGL unavailable)
  function activateHeroFallback() {
    heroSection.classList.add('is-webgl-fallback');
    if (heroEngineLabel) heroEngineLabel.textContent = 'CSS 3D';
    if (hero3dStatus) {
      hero3dStatus.textContent = 'CSS 3D Perspective Stage Active • Scroll down to explore gallery';
    }
    if (heroFallbackCards && heroFallbackCards.children.length === 0) {
      const picks = GALLERY_ITEMS.filter((item) => item.heroFeatured).slice(0, 3);
      picks.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = `fallback-card fallback-card--${idx + 1}`;
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.alt;
        card.appendChild(img);
        heroFallbackCards.appendChild(card);
      });
    }
  }

  // Initialize Genuine Three.js Hero Scene
  // Order matched to hero desktop plane orientations (landscape, portrait, landscape, landscape, landscape, portrait)
  const heroOrder = ['space-01', 'tech-01', 'nature-01', 'wildlife-01', 'arch-02', 'arch-01'];
  const heroFeaturedItems = heroOrder
    .map((id) => GALLERY_ITEMS.find((item) => item.id === id))
    .filter(Boolean);
  initHeroScene({
    container: heroCanvasWrap,
    heroSection,
    items: heroFeaturedItems.length >= 6 ? heroFeaturedItems : GALLERY_ITEMS.slice(0, 6),
    onFallback: activateHeroFallback,
    onCardHover: (item) => {
      if (!hero3dPill || !hero3dStatus) return;
      hero3dPill.classList.toggle('is-hovering-card', Boolean(item));
      hero3dStatus.textContent = item
        ? `Click frame to inspect: ${item.title}`
        : 'Move pointer to orbit 3D frames • Click a frame to inspect';
    },
    onCardSelect: (item) => {
      const idx = currentVisibleItems.findIndex((entry) => entry.id === item.id);
      if (idx >= 0) {
        lightbox.open(currentVisibleItems, idx);
      } else {
        lightbox.open(GALLERY_ITEMS, GALLERY_ITEMS.findIndex((e) => e.id === item.id));
      }
    }
  });

  // Search Input & Clear Handling
  searchInput.addEventListener('input', () => {
    state.searchQuery = searchInput.value;
    searchBox.classList.toggle('has-value', state.searchQuery.trim().length > 0);
    updateGalleryView();
  });

  searchClearBtn.addEventListener('click', () => {
    state.searchQuery = '';
    searchInput.value = '';
    searchBox.classList.remove('has-value');
    updateGalleryView();
    searchInput.focus();
  });

  // Sort Control
  sortSelect.addEventListener('change', () => {
    state.sortMode = sortSelect.value;
    updateGalleryView();
  });

  // Jump to Favourites from Navbar / Hero / Mobile Drawer
  function jumpToFavorites() {
    state.favoritesOnly = true;
    updateGalleryView();
    document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' });
  }

  navFavBtn.addEventListener('click', () => {
    if (state.favoritesOnly) {
      state.favoritesOnly = false;
      updateGalleryView();
    } else {
      jumpToFavorites();
    }
  });

  heroFavBtn.addEventListener('click', jumpToFavorites);

  // Mobile Drawer Controls
  function setMobileDrawer(open) {
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    mobileMenuBtn.innerHTML = `<i data-lucide="${open ? 'x' : 'menu'}" aria-hidden="true"></i>`;
    refreshIcons(mobileMenuBtn);
  }

  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.contains('is-open');
    setMobileDrawer(!isOpen);
  });

  mobileDrawer.querySelectorAll('[data-mobile-link]').forEach((link) => {
    link.addEventListener('click', () => setMobileDrawer(false));
  });

  mobileFavLink.addEventListener('click', () => {
    setMobileDrawer(false);
    jumpToFavorites();
  });

  // Keyboard "/" Shortcut to Focus Search (when lightbox closed & not typing)
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
      setMobileDrawer(false);
      return;
    }

    if (
      event.key === '/' &&
      !lightbox.isOpen() &&
      document.activeElement?.tagName !== 'INPUT' &&
      document.activeElement?.tagName !== 'TEXTAREA' &&
      document.activeElement?.tagName !== 'SELECT'
    ) {
      event.preventDefault();
      searchInput.focus();
      searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  // Scroll Progress, Sticky Header, Active Section & Back-to-Top
  const sections = ['hero', 'gallery', 'about'].map((id) => document.getElementById(id));

  const handleScroll = () => {
    const scrollY = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    siteHeader.classList.toggle('is-scrolled', scrollY > 30);
    backToTopBtn.classList.toggle('is-visible', scrollY > 520);

    let activeId = 'hero';
    const probe = scrollY + window.innerHeight * 0.35;
    for (const sec of sections) {
      if (sec && sec.offsetTop <= probe) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.navTarget === activeId);
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });

  // Subtle Ambient Cursor Glow (Desktop fine pointer, non-reduced-motion)
  if (
    cursorAura &&
    !prefersReducedMotion() &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  ) {
    let auraVisible = false;
    window.addEventListener(
      'mousemove',
      (event) => {
        if (!auraVisible) {
          auraVisible = true;
          cursorAura.style.opacity = '1';
        }
        cursorAura.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
      },
      { passive: true }
    );
  }

  // GSAP Hero Entrance & Scroll Reveals
  if (!prefersReducedMotion()) {
    gsap.from('.gs-hero-reveal', {
      opacity: 0,
      y: 16,
      duration: 0.52,
      stagger: 0.055,
      ease: 'power3.out',
      clearProps: 'opacity,transform'
    });

    gsap.from('.gs-about-card', {
      scrollTrigger: {
        trigger: '.about-grid',
        start: 'top 84%',
        once: true
      },
      opacity: 0,
      y: 28,
      duration: 0.65,
      stagger: 0.14,
      ease: 'power3.out',
      clearProps: 'opacity,transform'
    });
  }
});
