(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme
  const themeButton = $('.theme-toggle');
  const themeColor = $('meta[name="theme-color"]');
  const syncThemeColor = () => {
    if (themeColor) themeColor.setAttribute('content', root.dataset.theme === 'light' ? '#f5f1e8' : '#0a1117');
  };
  try {
    const savedTheme = localStorage.getItem('portfolio-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
  } catch (_) {}
  syncThemeColor();
  themeButton?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    syncThemeColor();
    try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch (_) {}
  });

  // Animated technology network background
  const techCanvas = $('.tech-canvas');
  const techContext = techCanvas?.getContext('2d');
  if (techContext && !reduceMotion) {
    const scene = { width: 0, height: 0, dpr: 1, nodes: [], accent: '#8fd0bd', alt: '#7fb0dc', frame: 0, last: 0, colorTick: 0 };
    const readColors = () => {
      const styles = getComputedStyle(root);
      scene.accent = styles.getPropertyValue('--accent').trim() || '#8fd0bd';
      scene.alt = styles.getPropertyValue('--accent-alt').trim() || '#7fb0dc';
    };
    const createNodes = () => {
      const count = Math.max(18, Math.min(64, Math.round((scene.width * scene.height) / 26000)));
      scene.nodes = Array.from({ length: count }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = .06 + Math.random() * .12;
        return {
          x: Math.random() * scene.width,
          y: Math.random() * scene.height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: .9 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          alt: Math.random() < .28
        };
      });
    };
    const resizeScene = () => {
      scene.width = window.innerWidth;
      scene.height = window.innerHeight;
      scene.dpr = Math.min(window.devicePixelRatio || 1, 2);
      techCanvas.width = Math.round(scene.width * scene.dpr);
      techCanvas.height = Math.round(scene.height * scene.dpr);
      techContext.setTransform(scene.dpr, 0, 0, scene.dpr, 0, 0);
      scene.last = 0;
      readColors();
      createNodes();
    };
    const drawScene = now => {
      // Warna diambil ulang berkala agar canvas ikut berubah saat tema diganti.
      if (now - scene.colorTick > 900) {
        readColors();
        scene.colorTick = now;
      }
      const dt = Math.min(40, now - (scene.last || now)) / 16.667;
      scene.last = now;
      techContext.clearRect(0, 0, scene.width, scene.height);

      for (const node of scene.nodes) {
        node.x += node.vx * dt;
        node.y += node.vy * dt;
        if (node.x < -24) node.x = scene.width + 24;
        if (node.x > scene.width + 24) node.x = -24;
        if (node.y < -24) node.y = scene.height + 24;
        if (node.y > scene.height + 24) node.y = -24;
      }

      const linkDistance = Math.max(100, Math.min(150, scene.width * .11));
      techContext.lineWidth = 1;
      for (let i = 0; i < scene.nodes.length; i++) {
        for (let j = i + 1; j < scene.nodes.length; j++) {
          const a = scene.nodes[i];
          const b = scene.nodes[j];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance > linkDistance) continue;
          techContext.globalAlpha = (1 - distance / linkDistance) * .28;
          techContext.strokeStyle = scene.accent;
          techContext.beginPath();
          techContext.moveTo(a.x, a.y);
          techContext.lineTo(b.x, b.y);
          techContext.stroke();
        }
      }

      for (const node of scene.nodes) {
        const pulse = .5 + .5 * Math.sin(now / 1500 + node.phase);
        techContext.globalAlpha = .22 + pulse * .28;
        techContext.fillStyle = node.alt ? scene.alt : scene.accent;
        techContext.beginPath();
        techContext.arc(node.x, node.y, node.radius + pulse * .5, 0, Math.PI * 2);
        techContext.fill();
        if (node.alt) {
          techContext.globalAlpha = .06 + pulse * .1;
          techContext.strokeStyle = scene.alt;
          techContext.beginPath();
          techContext.arc(node.x, node.y, node.radius + 4, 0, Math.PI * 2);
          techContext.stroke();
        }
      }

      techContext.globalAlpha = 1;
      scene.frame = requestAnimationFrame(drawScene);
    };
    const startScene = () => {
      if (scene.frame) return;
      scene.last = 0;
      scene.frame = requestAnimationFrame(drawScene);
    };
    const stopScene = () => {
      cancelAnimationFrame(scene.frame);
      scene.frame = 0;
    };

    resizeScene();
    startScene();
    window.addEventListener('focus', startScene);
    window.addEventListener('resize', resizeScene);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopScene();
      else startScene();
    });
  }

  // Soft glow that follows the pointer on desktop
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight * .32;
    let pointerFrame = 0;
    const paintGlow = () => {
      root.style.setProperty('--pointer-x', `${pointerX}px`);
      root.style.setProperty('--pointer-y', `${pointerY}px`);
      pointerFrame = 0;
    };
    window.addEventListener('pointermove', event => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(paintGlow);
    }, { passive: true });
    paintGlow();
  }

  // Mobile navigation
  const menuButton = $('.mobile-menu-toggle');
  const mobileNav = $('.mobile-nav');
  const setMobileNav = open => {
    mobileNav?.classList.toggle('open', open);
    menuButton?.setAttribute('aria-expanded', String(open));
    const symbol = menuButton?.querySelector('span');
    if (symbol) symbol.textContent = open ? '−' : '＋';
  };
  menuButton?.addEventListener('click', () => {
    setMobileNav(!mobileNav?.classList.contains('open'));
  });
  $$('.mobile-nav a').forEach(link => link.addEventListener('click', () => setMobileNav(false)));

  // Keep sticky offsets aligned with the real mobile header height
  const mobileHeader = $('.mobile-header');
  const syncMobileHeader = () => {
    if (mobileHeader) root.style.setProperty('--mobile-header-h', `${mobileHeader.offsetHeight}px`);
  };
  syncMobileHeader();
  window.addEventListener('load', syncMobileHeader);
  if ('fonts' in document) document.fonts.ready.then(syncMobileHeader);

  // Reading progress
  const progress = $('.reading-progress span');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Active section navigation + section status
  const navLinks = $$('.nav-link, .mobile-nav a');
  const sections = $$('.section-anchor');
  const statusNumber = $('.status-number');
  const statusName = $('.status-name');
  const labels = { contact: 'Contact' };
  $$('.nav-link').forEach(link => {
    const index = link.querySelector('.nav-index');
    labels[link.getAttribute('href').slice(1)] = link.textContent.replace(index?.textContent || '', '').trim();
  });

  let navLock = 0;
  const setActiveSection = id => {
    const index = sections.findIndex(section => section.id === id);
    if (index < 0) return;
    if (statusNumber) {
      statusNumber.textContent = String(index + 1).padStart(2, '0');
      statusName.textContent = labels[id] || id;
    }
    sections.forEach(section => section.classList.toggle('is-current', section.id === id));
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (Date.now() < navLock) return;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        setActiveSection(entry.target.id);
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(section => observer.observe(section));
  }

  // Arrival feedback for in-page navigation
  const flashSection = id => {
    const target = document.getElementById(id);
    if (!target || reduceMotion) return;
    target.classList.remove('is-arriving');
    void target.offsetWidth;
    target.classList.add('is-arriving');
    window.setTimeout(() => target.classList.remove('is-arriving'), 900);
  };

  $$('a[href^="#"]').forEach(link => link.addEventListener('click', () => {
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target?.classList.contains('section-anchor')) return;
    navLock = Date.now() + 900;
    setActiveSection(id);
    flashSection(id);
  }));

  // Project filters
  const filterButtons = $$('.filter-button');
  const projectCards = $$('.project-card');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    projectCards.forEach(card => {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
    });
  }));

  // Project dialog
  const projectDialog = $('.project-dialog');
  $$('.project-detail-button').forEach(button => button.addEventListener('click', () => {
    $('#dialog-title').textContent = button.dataset.title || 'Project details';
    $('.dialog-description').textContent = button.dataset.description || '';
    $('.dialog-stack').textContent = button.dataset.stack || '';
    projectDialog?.showModal();
  }));

  // Photo lightbox
  const lightbox = $('.lightbox');
  const lightboxImage = $('.lightbox-image');
  const lightboxCaption = $('.lightbox-caption');
  const lightboxFileLink = $('.lightbox-file-link');
  let lastZoomed = null;
  const openLightbox = image => {
    if (!lightbox || !lightboxImage || lightbox.open || !image?.naturalWidth) return;
    lastZoomed = image;
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt || '';
    lightboxCaption.textContent = image.alt || '';
    if (lightboxFileLink) lightboxFileLink.href = image.currentSrc || image.src;
    lightbox.showModal();
  };
  $$('.portrait, .experience-media img, .project-visual img').forEach(image => {
    image.dataset.zoom = 'true';
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', `Perbesar foto: ${image.alt || 'foto'}`);
    image.title = 'Klik untuk memperbesar';
    image.addEventListener('click', () => openLightbox(image));
    image.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(image);
      }
    });
  });
  // Klik di mana saja pada bingkai foto juga membuka lightbox.
  $$('.experience-media, .project-visual, .portrait-wrap').forEach(container => {
    const image = container.querySelector('img');
    if (!image) return;
    container.addEventListener('click', event => {
      if (event.target.closest('a, button')) return;
      openLightbox(image);
    });
  });
  // Di ponsel, teks "Klik foto untuk memperbesar" juga membuka pratinjau.
  const mobilePortrait = $('.mobile-portrait');
  const mobilePortraitImage = mobilePortrait?.querySelector('.portrait');
  if (mobilePortrait && mobilePortraitImage) {
    mobilePortrait.addEventListener('click', event => {
      if (event.target.closest('a, button')) return;
      openLightbox(mobilePortraitImage);
    });
  }
  lightbox?.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });
  $('.lightbox-close')?.addEventListener('click', () => lightbox?.close());
  lightbox?.addEventListener('close', () => {
    if (lightbox.open) return;
    lightboxImage?.removeAttribute('src');
    lightboxFileLink?.removeAttribute('href');
    lastZoomed?.focus({ preventScroll: true });
    lastZoomed = null;
  });

  // Certificate dialog
  const certDialog = $('.cert-dialog');
  const certTitle = $('#cert-title');
  const certImage = $('.cert-image');
  const certFrame = $('.cert-frame');
  const certEmpty = $('.cert-empty');
  const certLink = $('.cert-link');
  const missingText = 'File sertifikat belum ditambahkan. Simpan file di folder assets/sertifikat/ agar tampil di sini.';

  certImage?.addEventListener('error', () => {
    if (certImage.hidden) return;
    certImage.hidden = true;
    certEmpty.textContent = missingText;
    certEmpty.hidden = false;
  });

  $$('.certificate-open').forEach(button => button.addEventListener('click', () => {
    const src = button.dataset.cert;
    const isPdf = /\.pdf($|\?)/i.test(src);
    certTitle.textContent = button.dataset.title || 'Sertifikat';
    certLink.href = src;
    certEmpty.hidden = true;
    certImage.alt = button.dataset.title || 'Sertifikat';
    certImage.hidden = true;
    certImage.removeAttribute('src');
    certFrame.hidden = true;
    certFrame.removeAttribute('src');
    if (isPdf) {
      certFrame.title = `Pratinjau ${button.dataset.title || 'sertifikat'}`;
      certFrame.src = src;
      certFrame.hidden = false;
    } else {
      certImage.hidden = false;
      certImage.src = src;
    }
    certDialog?.showModal();
  }));

  certDialog?.addEventListener('close', () => {
    certFrame?.removeAttribute('src');
    certImage?.removeAttribute('src');
  });

  // Baris sertifikat juga bisa diklik, bukan hanya tombolnya.
  $$('.certificate-item').forEach(item => {
    item.addEventListener('click', event => {
      if (event.target.closest('a, button')) return;
      item.querySelector('.certificate-open')?.click();
    });
  });

  // Shared dialog controls
  const closeDialogs = () => {
    projectDialog?.close();
    certDialog?.close();
  };
  $$('.dialog-close').forEach(button => button.addEventListener('click', closeDialogs));
  [projectDialog, certDialog].forEach(dialog => dialog?.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  }));
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (projectDialog?.open || certDialog?.open) closeDialogs();
    if (lightbox?.open) lightbox.close();
    setMobileNav(false);
  });
  window.addEventListener('resize', () => {
    syncMobileHeader();
    if (window.innerWidth > 760) setMobileNav(false);
  });

  // Copy email
  const copyButton = $('.copy-email');
  copyButton?.addEventListener('click', async () => {
    const email = copyButton.dataset.email;
    const feedback = $('.contact-feedback');
    try {
      await navigator.clipboard.writeText(email);
      feedback.textContent = 'Email berhasil disalin.';
      copyButton.innerHTML = 'Copied <span>✓</span>';
    } catch (_) {
      feedback.textContent = `Salin email ini secara manual: ${email}`;
    }
    window.setTimeout(() => {
      copyButton.innerHTML = 'Copy email <span>＋</span>';
    }, 2200);
  });

  // Footer year
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Reveal on scroll
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const revealTargets = $$('.content-section, .contact-section');
    revealTargets.forEach(element => element.classList.add('reveal-ready'));
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealTargets.forEach(element => revealObserver.observe(element));
  }
})();
