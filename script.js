(() => {
  const navItems = Array.from(document.querySelectorAll('.nav-item[data-view]'));
  const viewPanels = Array.from(document.querySelectorAll('.view-panel[data-view]'));
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const menuBtn = document.getElementById('mobileMenuBtn');
  const sidebarCloseBtn = document.getElementById('sidebarCloseBtn');

  function closeSidebar() {
    sidebar?.classList.remove('is-open');
    backdrop?.classList.remove('is-open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  }

  function openSidebar() {
    sidebar?.classList.add('is-open');
    backdrop?.classList.add('is-open');
    menuBtn?.setAttribute('aria-expanded', 'true');
  }

  let viewHistoryDepth = 0;

  function setActiveView(viewId, updateHash = true) {
    const targetPanel = viewPanels.find((p) => p.dataset.view === viewId);
    const resolvedId = targetPanel ? viewId : 'overview';

    const navHighlightId = resolvedId.startsWith('project-')
      ? 'projects'
      : resolvedId.startsWith('research-')
        ? 'financial-research'
        : resolvedId;
    navItems.forEach((item) => {
      const active = item.dataset.view === navHighlightId;
      item.classList.toggle('is-active', active);
      if (active) {
        item.setAttribute('aria-current', 'page');
      } else {
        item.removeAttribute('aria-current');
      }
    });

    viewPanels.forEach((panel) => {
      const active = panel.dataset.view === resolvedId;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });

    const shell = document.querySelector('.app-shell');
    shell?.classList.toggle('is-no-hero', resolvedId === 'projects' || resolvedId.startsWith('project-') || resolvedId.startsWith('research-') || resolvedId === 'financial-research' || resolvedId === 'experience' || resolvedId === 'designs' || resolvedId === 'articles' || resolvedId === 'about' || resolvedId === 'resume' || resolvedId === 'contact');
    shell?.classList.toggle('is-resume-view', resolvedId === 'resume');

    if (typeof syncCarouselVideos === 'function') {
      syncCarouselVideos(resolvedId === 'overview');
    }

    if (updateHash) {
      const nextHash = resolvedId === 'overview' ? '#overview' : `#${resolvedId}`;
      if (window.location.hash !== nextHash) {
        history.pushState({ view: resolvedId }, '', nextHash);
        viewHistoryDepth += 1;
      }
    }

    closeSidebar();
  }

  navItems.forEach((item) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      setActiveView(item.dataset.view);
    });
  });

  // Links anywhere in content that jump to another view
  document.addEventListener('click', (e) => {
    if (e.target.closest('.research-doc-actions, .activity-doc-links, a[download]')) return;
    const jump = e.target.closest('[data-jump-view]');
    if (!jump) return;
    e.preventDefault();
    if (jump.classList.contains('app-detail-back') && viewHistoryDepth > 0) {
      history.back();
      return;
    }
    setActiveView(jump.dataset.jumpView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const jump = e.target.closest?.('article[data-jump-view]');
    if (!jump) return;
    e.preventDefault();
    setActiveView(jump.dataset.jumpView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Mobile drawer toggle
  menuBtn?.addEventListener('click', () => {
    const isOpen = sidebar?.classList.contains('is-open');
    if (isOpen) closeSidebar();
    else openSidebar();
  });

  backdrop?.addEventListener('click', closeSidebar);
  sidebarCloseBtn?.addEventListener('click', closeSidebar);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSidebar();
  });

  // Brand returns to Overview
  document.querySelectorAll('.js-go-home').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      setActiveView('overview');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Featured Work Carousel
  const track = document.getElementById('carouselTrack');
  const dots = Array.from(document.querySelectorAll('.carousel-dot'));
  const carousel = document.getElementById('featuredCarousel');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  let activeSlide = 0;

  function syncCarouselVideos(isOverviewVisible = true) {
    if (!track) return;
    const slides = Array.from(track.querySelectorAll('.carousel-slide'));
    slides.forEach((slide, i) => {
      const video = slide.querySelector('video');
      if (!video) return;
      video.loop = true;
      if (isOverviewVisible && i === activeSlide) {
        try { video.currentTime = 0; } catch {}
        video.play().catch(() => {});
      } else {
        video.pause();
        try { video.currentTime = 0; } catch {}
      }
    });
  }

  function goToSlide(index) {
    if (!track || dots.length === 0) return;
    activeSlide = (index + dots.length) % dots.length;
    track.style.transform = `translate3d(-${activeSlide * 100}%, 0, 0)`;

    dots.forEach((dot, i) => {
      const isCurrent = i === activeSlide;
      dot.classList.toggle('is-active', isCurrent);
      dot.setAttribute('aria-selected', String(isCurrent));
      dot.setAttribute('tabindex', isCurrent ? '0' : '-1');
    });

    const overviewPanel = viewPanels.find((p) => p.dataset.view === 'overview');
    const isOverviewVisible = Boolean(overviewPanel && !overviewPanel.hidden);
    syncCarouselVideos(isOverviewVisible);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goToSlide(i));
  });

  // Experience showcase dots, chevrons & horizontal slide
  const expDots = Array.from(document.querySelectorAll('.exp-dot'));
  const expTrack = document.getElementById('expShowcaseTrack');
  const expPrev = document.getElementById('expPrev');
  const expNext = document.getElementById('expNext');
  let activeExpSlide = 0;

  function goToExpSlide(index) {
    if (!expDots.length) return;
    activeExpSlide = (index + expDots.length) % expDots.length;
    expDots.forEach((d, idx) => {
      const current = idx === activeExpSlide;
      d.classList.toggle('is-active', current);
      d.setAttribute('aria-selected', String(current));
    });
    if (expTrack) {
      const firstCard = expTrack.querySelector('.experience-showcase-card');
      if (firstCard) {
        const step = (firstCard.getBoundingClientRect().width + 20) * 2;
        expTrack.style.transform = `translate3d(-${activeExpSlide * step}px, 0, 0)`;
      }
    }
  }

  expDots.forEach((dot, i) => {
    dot.addEventListener('click', () => goToExpSlide(i));
  });
  expPrev?.addEventListener('click', () => goToExpSlide(activeExpSlide - 1));
  expNext?.addEventListener('click', () => goToExpSlide(activeExpSlide + 1));

  // Arrow-based 3-up project gallery strips
  function initGalleryStrip(trackId, prevId, nextId) {
    const stripTrack = document.getElementById(trackId);
    const stripPrev = document.getElementById(prevId);
    const stripNext = document.getElementById(nextId);
    if (!stripTrack) return;
    let offset = 0;

    function updateStrip(delta) {
      const cards = Array.from(stripTrack.querySelectorAll('.app-gallery-slot'));
      if (!cards.length) return;
      const visibleCount = window.innerWidth <= 960 ? 1 : 2;
      const maxOffset = Math.max(0, cards.length - visibleCount);
      offset = Math.max(0, Math.min(maxOffset, offset + delta));
      const step = cards[0].getBoundingClientRect().width + 16;
      stripTrack.style.transform = `translate3d(-${offset * step}px, 0, 0)`;
    }

    stripPrev?.addEventListener('click', () => updateStrip(-1));
    stripNext?.addEventListener('click', () => updateStrip(1));
    window.addEventListener('resize', () => updateStrip(0));
  }

  initGalleryStrip('shamGalleryTrack', 'shamGalleryPrev', 'shamGalleryNext');
  initGalleryStrip('juitGalleryTrack', 'juitGalleryPrev', 'juitGalleryNext');
  initGalleryStrip('nintendidntGalleryTrack', 'nintendidntGalleryPrev', 'nintendidntGalleryNext');

  // Designs filter tabs & shared-element FLIP media modal (supports designs + project galleries, images + videos)
  const designTabs = Array.from(document.querySelectorAll('.design-filter-tab'));
  const designCards = Array.from(document.querySelectorAll('.design-card[data-category]'));
  const projectZoomCards = Array.from(document.querySelectorAll('.js-media-zoom'));
  const lightbox = document.getElementById('designLightbox');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxShell = document.getElementById('lightboxShell');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxVideo = document.getElementById('lightboxVideo');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let activeDesignFilter = 'conceptuals';
  let activeLightboxIndex = 0;
  let activeLightboxItems = [];
  let activeMorphCard = null;
  let isClosingLightbox = false;
  let activeMorphAnim = null;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MORPH_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const MORPH_DURATION = 380;

  function getVisibleDesignCards() {
    return designCards.filter((card) => !card.hidden);
  }

  function applyDesignFilter(filter) {
    activeDesignFilter = filter;
    designCards.forEach((card) => {
      card.hidden = card.dataset.category !== filter;
    });
  }

  function clearMorphSource() {
    if (activeMorphCard) {
      activeMorphCard.classList.remove('is-morph-source');
      activeMorphCard = null;
    }
  }

  function computeFlipTransform(fromRect, toRect) {
    const dx = (fromRect.left + fromRect.width / 2) - (toRect.left + toRect.width / 2);
    const dy = (fromRect.top + fromRect.height / 2) - (toRect.top + toRect.height / 2);
    const sx = fromRect.width / Math.max(toRect.width, 1);
    const sy = fromRect.height / Math.max(toRect.height, 1);
    return `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
  }

  const pageLoader = document.getElementById('pageLoader');
  const resumeLoader = document.getElementById('resumeLoader');
  const resumeEmbed = document.getElementById('resumeEmbed');
  const lightboxLoader = document.getElementById('lightboxLoader');

  function hideLoader(el) {
    if (!el) return;
    el.classList.add('is-hidden');
    window.setTimeout(() => {
      if (el.classList.contains('is-hidden')) el.hidden = true;
    }, 280);
  }

  function showLoader(el) {
    if (!el) return;
    el.hidden = false;
    el.classList.remove('is-hidden');
  }

  if (pageLoader) {
    const dismissPageLoader = () => hideLoader(pageLoader);
    if (document.readyState === 'complete') {
      dismissPageLoader();
    } else {
      window.addEventListener('load', dismissPageLoader, { once: true });
      window.setTimeout(dismissPageLoader, 2500);
    }
  }

  if (resumeEmbed && resumeLoader) {
    const RESUME_DESKTOP_SRC = 'https://docs.google.com/document/d/1PJncdTALCxnLcu1xjmKU5JAYqFUeJspKupolmAHiZoI/preview';
    const RESUME_MOBILE_SRC = 'https://docs.google.com/document/d/1PJncdTALCxnLcu1xjmKU5JAYqFUeJspKupolmAHiZoI/mobilebasic';
    const mobileResumeQuery = window.matchMedia('(max-width: 900px)');

    const syncResumeSrc = () => {
      const targetSrc = mobileResumeQuery.matches ? RESUME_MOBILE_SRC : RESUME_DESKTOP_SRC;
      if (resumeEmbed.getAttribute('src') !== targetSrc) {
        showLoader(resumeLoader);
        resumeEmbed.src = targetSrc;
      }
    };

    resumeEmbed.addEventListener('load', () => hideLoader(resumeLoader));
    resumeEmbed.addEventListener('error', () => hideLoader(resumeLoader));
    syncResumeSrc();
    mobileResumeQuery.addEventListener?.('change', syncResumeSrc);
  }

  function applyLightboxMedia(card) {
    if (!lightboxImg || !lightboxCaption || !card) return;
    const src = card.dataset.src || '';
    const title = card.dataset.title || '';
    const isVideo = card.dataset.mediaType === 'video';

    lightboxCaption.textContent = title;

    if (isVideo && lightboxVideo) {
      lightboxImg.hidden = true;
      lightboxImg.src = '';
      lightboxVideo.hidden = false;
      lightboxVideo.poster = card.dataset.poster || '';
      if (lightboxVideo.getAttribute('src') !== src) {
        showLoader(lightboxLoader);
        const onVideoReady = () => hideLoader(lightboxLoader);
        lightboxVideo.addEventListener('loadeddata', onVideoReady, { once: true });
        lightboxVideo.addEventListener('canplay', onVideoReady, { once: true });
        lightboxVideo.addEventListener('error', onVideoReady, { once: true });
        lightboxVideo.src = src;
      } else if (lightboxVideo.readyState >= 2) {
        hideLoader(lightboxLoader);
      } else {
        showLoader(lightboxLoader);
      }
      lightboxVideo.play().catch(() => {});
    } else {
      if (lightboxVideo) {
        lightboxVideo.pause();
        lightboxVideo.hidden = true;
        lightboxVideo.removeAttribute('src');
        lightboxVideo.load();
      }
      lightboxImg.hidden = false;
      lightboxImg.alt = title;
      if (lightboxImg.getAttribute('src') !== src) {
        showLoader(lightboxLoader);
        const onImgReady = () => hideLoader(lightboxLoader);
        lightboxImg.addEventListener('load', onImgReady, { once: true });
        lightboxImg.addEventListener('error', onImgReady, { once: true });
        lightboxImg.src = src;
        if (lightboxImg.complete && lightboxImg.naturalWidth > 0) {
          hideLoader(lightboxLoader);
        }
      } else if (lightboxImg.complete && lightboxImg.naturalWidth > 0) {
        hideLoader(lightboxLoader);
      }
    }
  }

  function setLightboxContent(card, animateSwitch = false) {
    if (!card) return;
    const currentMedia = card.dataset.mediaType === 'video' ? lightboxVideo : lightboxImg;
    if (animateSwitch && !prefersReducedMotion.matches) {
      lightboxImg?.classList.add('is-switching');
      lightboxVideo?.classList.add('is-switching');
      window.setTimeout(() => {
        applyLightboxMedia(card);
        lightboxImg?.classList.remove('is-switching');
        lightboxVideo?.classList.remove('is-switching');
        currentMedia?.classList.remove('is-switching');
      }, 120);
    } else {
      applyLightboxMedia(card);
    }
  }

  function showLightboxAt(index) {
    if (!activeLightboxItems.length) return;
    activeLightboxIndex = (index + activeLightboxItems.length) % activeLightboxItems.length;
    const nextCard = activeLightboxItems[activeLightboxIndex];

    if (activeMorphCard && activeMorphCard !== nextCard) {
      activeMorphCard.classList.remove('is-morph-source');
    }
    activeMorphCard = nextCard;
    activeMorphCard.classList.add('is-morph-source');

    setLightboxContent(nextCard, true);
  }

  function openLightbox(card, items) {
    activeLightboxItems = items;
    const idx = activeLightboxItems.indexOf(card);
    if (idx === -1 || !lightbox || !lightboxShell) return;

    activeMorphAnim?.cancel();
    isClosingLightbox = false;
    activeLightboxIndex = idx;

    const fromRect = card.getBoundingClientRect();
    setLightboxContent(card, false);

    document.body.classList.add('is-modal-open');
    lightbox.showModal();
    lightbox.classList.add('is-open');
    lightboxShell.focus({ preventScroll: true });

    clearMorphSource();
    activeMorphCard = card;
    card.classList.add('is-morph-source');

    if (prefersReducedMotion.matches) return;

    const toRect = lightboxShell.getBoundingClientRect();
    const startTransform = computeFlipTransform(fromRect, toRect);
    const startRadius = getComputedStyle(card).borderRadius || '16px';

    activeMorphAnim = lightboxShell.animate(
      [
        { transform: startTransform, borderRadius: startRadius, opacity: 0.92 },
        { transform: 'translate3d(0, 0, 0) scale(1, 1)', borderRadius: '24px', opacity: 1 }
      ],
      { duration: MORPH_DURATION, easing: MORPH_EASING, fill: 'none' }
    );
  }

  function finishCloseLightbox() {
    if (lightboxVideo) {
      lightboxVideo.pause();
      lightboxVideo.hidden = true;
      lightboxVideo.removeAttribute('src');
      lightboxVideo.load();
    }
    lightbox?.close();
    lightbox?.classList.remove('is-open');
    document.body.classList.remove('is-modal-open');
    clearMorphSource();
    isClosingLightbox = false;
    activeMorphAnim = null;
  }

  function closeLightbox() {
    if (!lightbox?.open || isClosingLightbox || !lightboxShell) return;
    isClosingLightbox = true;
    activeMorphAnim?.cancel();
    lightbox.classList.remove('is-open');

    const targetCard = activeMorphCard || activeLightboxItems[activeLightboxIndex];
    if (!targetCard || prefersReducedMotion.matches) {
      finishCloseLightbox();
      return;
    }

    const fromRect = lightboxShell.getBoundingClientRect();
    const toRect = targetCard.getBoundingClientRect();
    const endTransform = computeFlipTransform(toRect, fromRect);
    const endRadius = getComputedStyle(targetCard).borderRadius || '16px';

    activeMorphAnim = lightboxShell.animate(
      [
        { transform: 'translate3d(0, 0, 0) scale(1, 1)', borderRadius: '24px', opacity: 1 },
        { transform: endTransform, borderRadius: endRadius, opacity: 0.9 }
      ],
      { duration: 300, easing: MORPH_EASING, fill: 'forwards' }
    );

    activeMorphAnim.onfinish = () => {
      activeMorphAnim?.cancel();
      finishCloseLightbox();
    };
  }

  designTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      designTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      applyDesignFilter(tab.dataset.designFilter || 'conceptuals');
    });
  });

  designCards.forEach((card) => {
    card.addEventListener('click', () => openLightbox(card, getVisibleDesignCards()));
  });

  projectZoomCards.forEach((card) => {
    card.addEventListener('click', () => {
      const group = card.dataset.group || '';
      const groupItems = projectZoomCards.filter((item) => item.dataset.group === group);
      openLightbox(card, groupItems);
    });
  });

  document.querySelectorAll('.js-archive-open').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hero = btn.closest('.archive-happening-card')?.querySelector('.js-media-zoom');
      hero?.click();
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxBackdrop?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => showLightboxAt(activeLightboxIndex - 1));
  lightboxNext?.addEventListener('click', () => showLightboxAt(activeLightboxIndex + 1));

  lightbox?.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeLightbox();
  });

  lightbox?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      showLightboxAt(activeLightboxIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      showLightboxAt(activeLightboxIndex - 1);
    }
  });

  applyDesignFilter(activeDesignFilter);

  prevBtn?.addEventListener('click', () => goToSlide(activeSlide - 1));
  nextBtn?.addEventListener('click', () => goToSlide(activeSlide + 1));

  carousel?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(activeSlide + 1);
      dots[activeSlide]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(activeSlide - 1);
      dots[activeSlide]?.focus();
    }
  });

  // Pointer swipe support
  let pointerStartX = null;
  carousel?.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.carousel-dots-pill')) return;
    pointerStartX = e.clientX;
  });
  carousel?.addEventListener('pointerup', (e) => {
    if (pointerStartX === null) return;
    const dx = e.clientX - pointerStartX;
    pointerStartX = null;
    if (Math.abs(dx) > 48) {
      goToSlide(activeSlide + (dx < 0 ? 1 : -1));
    }
  });

  // Contact form feedback
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (formStatus) {
      formStatus.textContent = 'Thanks for reaching out! Connect this form to your preferred email endpoint to receive submissions.';
    }
    contactForm.reset();
  });

  // Initialize from hash
  const initialHash = window.location.hash.replace('#', '');
  setActiveView(initialHash || 'overview', false);
  goToSlide(0);

  window.addEventListener('popstate', () => {
    viewHistoryDepth = Math.max(0, viewHistoryDepth - 1);
    const next = window.location.hash.replace('#', '');
    setActiveView(next || 'overview', false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('hashchange', () => {
    const next = window.location.hash.replace('#', '');
    setActiveView(next || 'overview', false);
  });
})();
