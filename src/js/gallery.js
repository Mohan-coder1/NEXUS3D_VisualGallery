import gsap from 'gsap';
import { CATEGORY_LIST } from './filters.js';

/**
 * Renders category tabs, gallery cards with 3D perspective tilt,
 * progressive loading skeletons, error fallback images, and empty states.
 */
export function createGalleryRenderer({
  fallbackSrc,
  isFavorite,
  onToggleFavorite,
  onSelectCategory,
  onSelectFavoritesFilter,
  onOpenLightbox,
  onResetFilters,
  refreshIcons
}) {
  const tabsContainer = document.getElementById('category-tabs');
  const gridContainer = document.getElementById('gallery-grid');
  const emptyContainer = document.getElementById('gallery-empty');
  const emptyTitle = document.getElementById('empty-title');
  const emptyDesc = document.getElementById('empty-desc');
  const emptyResetBtn = document.getElementById('empty-reset-btn');
  const resultsMeta = document.getElementById('results-meta');

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchPointer = () =>
    window.matchMedia('(hover: none), (pointer: coarse)').matches;

  function renderCategoryTabs({ activeCategory, favoritesOnly, counts }) {
    const fragment = document.createDocumentFragment();

    for (const category of CATEGORY_LIST) {
      const isAll = category === 'All';
      const label = isAll ? 'All Images' : category;
      const isActive = !favoritesOnly && activeCategory === category;
      const count = counts.byCategory[category] ?? 0;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cat-pill${isActive ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(isActive));
      btn.dataset.category = category;

      const nameSpan = document.createElement('span');
      nameSpan.textContent = label;

      const countSpan = document.createElement('span');
      countSpan.className = 'cat-count';
      countSpan.textContent = String(count);

      btn.append(nameSpan, countSpan);
      btn.addEventListener('click', () => onSelectCategory(category));
      fragment.appendChild(btn);
    }

    // Dedicated Favourites Filter Pill
    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = `cat-pill cat-pill--fav${favoritesOnly ? ' is-active' : ''}`;
    favBtn.setAttribute('role', 'tab');
    favBtn.setAttribute('aria-selected', String(favoritesOnly));
    favBtn.dataset.filter = 'favorites';
    favBtn.innerHTML = `<i data-lucide="heart" aria-hidden="true"></i><span>Favourites</span><span class="cat-count">${counts.favorites}</span>`;
    favBtn.addEventListener('click', () => onSelectFavoritesFilter());

    fragment.appendChild(favBtn);
    tabsContainer.replaceChildren(fragment);
    refreshIcons(tabsContainer);
  }

  function attach3DTilt(cardEl, surfaceEl) {
    if (prefersReducedMotion() || isTouchPointer()) return;

    let rafId = null;
    let targetRx = 0;
    let targetRy = 0;
    let mx = 50;
    let my = 50;

    const applyTransform = () => {
      rafId = null;
      surfaceEl.style.transform = `rotateX(${targetRx.toFixed(2)}deg) rotateY(${targetRy.toFixed(2)}deg) translateZ(10px)`;
      surfaceEl.style.setProperty('--mx', `${mx.toFixed(1)}%`);
      surfaceEl.style.setProperty('--my', `${my.toFixed(1)}%`);
    };

    cardEl.addEventListener('mousemove', (event) => {
      if (prefersReducedMotion()) return;
      const rect = cardEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const relX = (event.clientX - rect.left) / rect.width;
      const relY = (event.clientY - rect.top) / rect.height;

      mx = relX * 100;
      my = relY * 100;
      targetRy = (relX - 0.5) * 14;
      targetRx = (0.5 - relY) * 12;

      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTransform);
      }
    });

    cardEl.addEventListener('mouseleave', () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      surfaceEl.style.transform = '';
    });
  }

  function createCardElement(item, index, visibleItems) {
    const fav = isFavorite(item.id);
    const article = document.createElement('article');
    article.className = `gallery-card card--${item.aspect}`;
    article.dataset.id = item.id;

    const surface = document.createElement('div');
    surface.className = 'card-surface';

    const glare = document.createElement('div');
    glare.className = 'card-glare';
    glare.setAttribute('aria-hidden', 'true');

    // Primary Accessible Open Button
    const openTrigger = document.createElement('button');
    openTrigger.type = 'button';
    openTrigger.className = 'card-open-trigger';
    openTrigger.setAttribute('aria-label', `Inspect ${item.title} (${item.category}) in full-screen lightbox`);
    openTrigger.addEventListener('click', () => {
      onOpenLightbox(visibleItems, index, openTrigger);
    });

    // Media Stage + Skeleton + Image
    const media = document.createElement('div');
    media.className = 'card-media';

    const skeleton = document.createElement('div');
    skeleton.className = 'card-skeleton';
    skeleton.setAttribute('aria-hidden', 'true');

    const img = document.createElement('img');
    img.className = 'card-img';
    img.src = item.src;
    img.alt = item.alt;
    img.loading = index < 6 ? 'eager' : 'lazy';
    img.decoding = 'async';

    const markLoaded = () => {
      surface.classList.add('is-loaded');
    };

    if (img.complete && img.naturalWidth > 0) {
      markLoaded();
    } else {
      img.addEventListener('load', markLoaded, { once: true });
      img.addEventListener(
        'error',
        () => {
          if (img.dataset.fallbackApplied) return;
          img.dataset.fallbackApplied = 'true';
          img.src = fallbackSrc;
          markLoaded();
        },
        { once: true }
      );
    }

    media.append(skeleton, img);

    // Top HUD: Category + Favourite Button
    const topBar = document.createElement('div');
    topBar.className = 'card-top-bar';

    const catBadge = document.createElement('span');
    catBadge.className = 'card-category-badge';
    catBadge.textContent = item.category;

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = `card-fav-btn${fav ? ' is-favorited' : ''}`;
    favBtn.dataset.favId = item.id;
    favBtn.setAttribute('aria-pressed', String(fav));
    favBtn.setAttribute(
      'aria-label',
      fav ? `Remove ${item.title} from favourites` : `Save ${item.title} to favourites`
    );
    favBtn.innerHTML = `<i data-lucide="heart" aria-hidden="true"></i>`;
    favBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      const nextFav = onToggleFavorite(item.id);
      favBtn.classList.toggle('is-favorited', nextFav);
      favBtn.setAttribute('aria-pressed', String(nextFav));
      favBtn.setAttribute(
        'aria-label',
        nextFav ? `Remove ${item.title} from favourites` : `Save ${item.title} to favourites`
      );
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          favBtn,
          { scale: 0.8 },
          { scale: 1, duration: 0.35, ease: 'back.out(2.4)' }
        );
      }
    });

    topBar.append(catBadge, favBtn);

    // Bottom Gradient Overlay
    const overlay = document.createElement('div');
    overlay.className = 'card-overlay';

    const meta = document.createElement('div');
    meta.className = 'card-meta';

    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = item.title;

    const credit = document.createElement('p');
    credit.className = 'card-credit';
    credit.textContent = `${item.artist} • ${item.license}`;

    meta.append(title, credit);

    const inspectPill = document.createElement('span');
    inspectPill.className = 'card-inspect-pill';
    inspectPill.innerHTML = `<i data-lucide="maximize-2" aria-hidden="true"></i><span>Inspect</span>`;

    overlay.append(meta, inspectPill);

    surface.append(glare, openTrigger, media, topBar, overlay);
    article.appendChild(surface);

    attach3DTilt(article, surface);
    return article;
  }

  function renderResultsMeta(visibleCount, totalCount, { favoritesOnly, activeCategory, searchQuery }) {
    const label = favoritesOnly
      ? 'favourite'
      : activeCategory === 'All'
      ? 'curated'
      : activeCategory.toLowerCase();

    const suffix = searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : '';
    resultsMeta.innerHTML = `Showing <strong>${visibleCount}</strong> of <strong>${totalCount}</strong> ${label} works${suffix}`;
  }

  function renderEmptyState({ favoritesOnly, searchQuery }) {
    emptyContainer.hidden = false;
    gridContainer.hidden = true;

    const iconWrap = document.getElementById('empty-icon-wrap');
    if (favoritesOnly && !searchQuery.trim()) {
      emptyTitle.textContent = 'No saved favourites yet';
      emptyDesc.textContent =
        'Tap the heart icon on any artwork card or inside the lightbox to build your personal 3D collection.';
      emptyResetBtn.querySelector('span').textContent = 'Explore All Images';
      iconWrap.innerHTML = `<i data-lucide="heart-off"></i>`;
    } else {
      emptyTitle.textContent = 'No matching visuals found';
      emptyDesc.textContent =
        'No artworks matched your active filters or search query. Clear your filters to reveal the full gallery.';
      emptyResetBtn.querySelector('span').textContent = 'Reset Filters & Search';
      iconWrap.innerHTML = `<i data-lucide="search-x"></i>`;
    }
    refreshIcons(emptyContainer);
  }

  function renderGrid(visibleItems, totalCount, state) {
    renderResultsMeta(visibleItems.length, totalCount, state);

    if (visibleItems.length === 0) {
      gridContainer.replaceChildren();
      renderEmptyState(state);
      return;
    }

    emptyContainer.hidden = true;
    gridContainer.hidden = false;

    const fragment = document.createDocumentFragment();
    visibleItems.forEach((item, index) => {
      fragment.appendChild(createCardElement(item, index, visibleItems));
    });

    gridContainer.replaceChildren(fragment);
    refreshIcons(gridContainer);

    if (!prefersReducedMotion()) {
      gsap.fromTo(
        gridContainer.children,
        { opacity: 0, y: 22, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          stagger: { amount: 0.35, from: 'start' },
          ease: 'power3.out',
          clearProps: 'opacity,transform'
        }
      );
    }
  }

  function syncFavoriteCards(favoriteIds) {
    const buttons = gridContainer.querySelectorAll('.card-fav-btn[data-fav-id]');
    buttons.forEach((btn) => {
      const id = btn.dataset.favId;
      const fav = favoriteIds.has(id);
      btn.classList.toggle('is-favorited', fav);
      btn.setAttribute('aria-pressed', String(fav));
    });
  }

  emptyResetBtn.addEventListener('click', onResetFilters);

  return {
    renderCategoryTabs,
    renderGrid,
    syncFavoriteCards
  };
}
