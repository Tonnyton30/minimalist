(() => {
  'use strict';

  const THEME_STORAGE_KEY = 'antonio_portfolio_theme';
  const FILTER_PILL_BASE = 'filter-pill rounded-md px-2.5 py-1 transition-colors';
  const FILTER_PILL_ACTIVE = `${FILTER_PILL_BASE} bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950`;
  const FILTER_PILL_INACTIVE = `${FILTER_PILL_BASE} text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100`;

  const data = window.PORTFOLIO_DATA;
  const certificates = [...data.certificates];

  const state = {
    filter: 'All',
    tourTimer: null,
    tourHideTimer: null,
    tourRunning: false,
    toastTimer: null
  };

  /**
   * Escape HTML special characters before interpolating strings into markup.
   * @param {string} value
   * @returns {string}
   */
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);
  }

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }

  function showToast(message) {
    const toastEl = document.getElementById('toast');
    if (!toastEl) return;

    toastEl.textContent = message;
    toastEl.classList.remove('hidden');

    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
  }

  function initTheme() {
    const htmlEl = document.documentElement;
    const moonIcon = document.getElementById('icon-moon');
    const sunIcon = document.getElementById('icon-sun');
    const toggleBtn = document.getElementById('theme-toggle');
    const avatarImg = document.getElementById('black');
    const lightAvatarSrc = avatarImg?.dataset.lightSrc;
    const darkAvatarSrc = avatarImg?.dataset.darkSrc;

    if (lightAvatarSrc && darkAvatarSrc) {
      // Preload both theme images so toggling switches immediately without flash.
      [lightAvatarSrc, darkAvatarSrc].forEach((src) => {
        const preload = new Image();
        preload.src = src;
      });
    }

    function applyTheme(mode) {
      const dark = mode === 'dark';
      htmlEl.classList.toggle('dark', dark);
      moonIcon.classList.toggle('hidden', dark);
      sunIcon.classList.toggle('hidden', !dark);
      if (avatarImg && lightAvatarSrc && darkAvatarSrc) {
        avatarImg.src = dark ? darkAvatarSrc : lightAvatarSrc;
      }
    }

    const savedTheme = readStorage(THEME_STORAGE_KEY);
    if (savedTheme === 'dark' || savedTheme === 'light') {
      applyTheme(savedTheme);
    }

    toggleBtn.addEventListener('click', () => {
      const next = htmlEl.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(next);
      writeStorage(THEME_STORAGE_KEY, next);
    });
  }

  function initClock() {
    const clockEl = document.getElementById('live-clock');

    function updateClock() {
      try {
        const formatted = new Intl.DateTimeFormat('en-PH', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
          timeZone: 'Asia/Manila'
        }).format(new Date());
        clockEl.textContent = `· ${formatted} PHT`;
      } catch {
        clockEl.textContent = '';
      }
    }

    updateClock();
    setInterval(updateClock, 30000);
  }

  function initScrollProgress() {
    const progressEl = document.getElementById('scroll-progress');

    window.addEventListener('scroll', () => {
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - doc.clientHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      progressEl.style.transform = `scaleX(${ratio})`;
    }, { passive: true });
  }

  function initMobileMenu() {
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    mobileBtn.addEventListener('click', () => {
      const hidden = mobileMenu.classList.toggle('hidden');
      mobileBtn.setAttribute('aria-expanded', String(!hidden));
    });

    document.querySelectorAll('.mobile-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function initRevealObserver() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  }

  function initMarquee() {
    const marqueeTrack = document.getElementById('marquee-track');
    const marqueeHtml = data.marqueeItems.map((item) => `
      <span class="inline-flex items-center gap-8 whitespace-nowrap">
        <span>${escapeHtml(item)}</span>
        <span class="h-1 w-1 rounded-full bg-neutral-300 dark:bg-neutral-700"></span>
      </span>
    `).join('');

    // Duplicate items to create a seamless infinite scroll loop.
    marqueeTrack.innerHTML = marqueeHtml + marqueeHtml;
  }

  function renderProjects() {
    const grid = document.getElementById('projects-grid');
    const items = state.filter === 'All'
      ? data.projects
      : data.projects.filter((project) => project.category === state.filter);

    grid.innerHTML = items.map((project) => `
      <button type="button" data-project-id="${escapeHtml(project.id)}" class="open-project card-lift text-left rounded-xl border border-line-light dark:border-line-dark bg-white dark:bg-surface-darkCard p-4 flex flex-col justify-between gap-4 hover:border-neutral-400 dark:hover:border-neutral-600">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2 font-mono text-[10px]">
            <span class="rounded border border-line-light dark:border-line-dark bg-surface-light dark:bg-surface-dark px-2 py-0.5 text-neutral-600 dark:text-neutral-400">${escapeHtml(project.badge)}</span>
            <span class="text-neutral-400">${escapeHtml(project.year)}</span>
          </div>
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-[15px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">${escapeHtml(project.name)}</h3>
            <span class="font-mono text-xs text-neutral-400">↗</span>
          </div>
          <p class="text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">${escapeHtml(project.summary)}</p>
        </div>
        <div class="font-mono text-[11px] text-neutral-400 dark:text-neutral-500">${escapeHtml(project.stack)}</div>
      </button>
    `).join('');
  }

  function initProjects() {
    renderProjects();

    document.getElementById('project-filters').addEventListener('click', (event) => {
      const btn = event.target.closest('.filter-pill');
      if (!btn) return;

      state.filter = btn.dataset.filter;
      document.querySelectorAll('.filter-pill').forEach((pill) => {
        const active = pill.dataset.filter === state.filter;
        pill.className = active ? FILTER_PILL_ACTIVE : FILTER_PILL_INACTIVE;
      });

      renderProjects();
    });
  }

  function initTechStack() {
    document.getElementById('stack-pills').innerHTML = data.techStack.map((tech) => `
      <span class="rounded-md border border-line-light dark:border-line-dark bg-white dark:bg-surface-darkCard px-3 py-1.5 font-mono text-[12px] text-neutral-700 dark:text-neutral-300 hover:-translate-y-0.5 hover:border-neutral-400 dark:hover:border-neutral-600 transition-all cursor-default">
        ${escapeHtml(tech)}
      </span>
    `).join('');
  }

  function renderCertificates() {
    const grid = document.getElementById('certificates-grid');
    grid.innerHTML = certificates.map((cert) => {
      const hasImage = Boolean(cert.image);
      const cardBorder = hasImage
        ? 'border border-line-light dark:border-line-dark hover:border-neutral-400 dark:hover:border-neutral-600'
        : 'border border-dashed border-neutral-300 dark:border-neutral-700 hover:border-neutral-500 dark:hover:border-neutral-500';
      const previewHtml = hasImage
        ? `
          <div class="overflow-hidden rounded-lg border border-line-light dark:border-line-dark bg-neutral-100 dark:bg-neutral-900 aspect-[16/11]">
            <img src="${escapeHtml(cert.image)}" alt="${escapeHtml(cert.title)} certificate" loading="lazy" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
          </div>
        `
        : '';
      const badgeLabel = cert.type || 'certificate';
      const idLabel = cert.credentialId ? `ID: ${escapeHtml(cert.credentialId)}` : 'No ID listed';

      return `
        <button type="button" data-cert-id="${escapeHtml(cert.id)}" class="group open-cert card-lift text-left rounded-xl ${cardBorder} bg-white dark:bg-surface-darkCard p-4 flex flex-col justify-between gap-3.5">
          <div class="space-y-3">
            ${previewHtml}
            <div class="flex items-center justify-between gap-2 font-mono text-[10px]">
              <span class="rounded border border-line-light dark:border-line-dark bg-surface-light dark:bg-surface-dark px-2 py-0.5 text-neutral-600 dark:text-neutral-400">${escapeHtml(badgeLabel)}</span>
              <span class="text-neutral-400">${escapeHtml(cert.date)}</span>
            </div>
            <div class="space-y-1">
              <h3 class="text-[15px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 leading-snug">${escapeHtml(cert.title)}</h3>
              <p class="text-[13px] text-neutral-500 dark:text-neutral-400">${escapeHtml(cert.issuer)}</p>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2 pt-2 border-t border-line-light/80 dark:border-line-dark/80 font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
            <span class="truncate">${idLabel}</span>
            <span class="shrink-0">view ↗</span>
          </div>
        </button>
      `;
    }).join('');
  }

  function initModals() {
    const detailModal = document.getElementById('detail-modal');
    const addCertModal = document.getElementById('add-cert-modal');

    function closeDetailModal() {
      detailModal.classList.add('hidden');
    }

    function openDetailModal({ tag, title, meta, bodyHtml, footerMeta, closeLabel }) {
      document.getElementById('modal-tag').textContent = tag;
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-meta').textContent = meta;
      document.getElementById('modal-body').innerHTML = bodyHtml;
      document.getElementById('modal-footer').innerHTML = `
        <span class="font-mono text-[11px] text-neutral-400">${escapeHtml(footerMeta)}</span>
        <button type="button" id="modal-done-btn" class="font-mono text-xs underline underline-offset-4">${escapeHtml(closeLabel)}</button>
      `;
      document.getElementById('modal-done-btn').addEventListener('click', closeDetailModal);
      detailModal.classList.remove('hidden');
    }

    document.getElementById('modal-close').addEventListener('click', closeDetailModal);
    detailModal.addEventListener('click', (event) => {
      if (event.target === detailModal) closeDetailModal();
    });

    document.getElementById('projects-grid').addEventListener('click', (event) => {
      const btn = event.target.closest('.open-project');
      if (!btn) return;

      const project = data.projects.find((item) => item.id === btn.dataset.projectId);
      if (!project) return;

      openDetailModal({
        tag: project.category,
        title: project.name,
        meta: `${project.badge} · ${project.year}`,
        bodyHtml: `<p>${escapeHtml(project.summary)}</p><p>${escapeHtml(project.details)}</p>`,
        footerMeta: project.stack,
        closeLabel: 'done'
      });
    });

    document.getElementById('certificates-grid').addEventListener('click', (event) => {
      const btn = event.target.closest('.open-cert');
      if (!btn) return;

      const cert = certificates.find((item) => item.id === btn.dataset.certId);
      if (!cert) return;

      const previewHtml = cert.image
        ? `
          <div class="mt-3 overflow-hidden rounded-xl border border-line-light dark:border-line-dark bg-neutral-100 dark:bg-neutral-900">
            <img src="${escapeHtml(cert.image)}" alt="${escapeHtml(cert.title)} certificate" class="w-full h-auto block" />
          </div>
        `
        : `<div class="mt-2 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 bg-surface-light dark:bg-surface-dark p-6 text-center font-mono text-[11px] text-neutral-500">Certificate Image Preview Area<br/>(Swap with real PDF / PNG later)</div>`;

      const pdfLinkHtml = cert.pdf
        ? `<div class="mt-3"><a href="${escapeHtml(cert.pdf)}" target="_blank" rel="noreferrer" class="inline-flex items-center gap-1.5 font-mono text-xs text-neutral-700 dark:text-neutral-300 underline underline-offset-4 hover:text-neutral-950 dark:hover:text-white">open original pdf ↗</a></div>`
        : '';

      openDetailModal({
        tag: cert.type ? `certificate of ${cert.type.toLowerCase()}` : 'certificate preview',
        title: cert.title,
        meta: `${cert.issuer} · ${cert.date}`,
        bodyHtml: `
          ${previewHtml}
          <p class="mt-3 text-[14px]">${escapeHtml(cert.description)}</p>
          ${pdfLinkHtml}
        `,
        footerMeta: cert.credentialId ? `ID: ${cert.credentialId}` : 'No ID listed',
        closeLabel: 'close'
      });
    });

    const closeAddCertModal = () => addCertModal.classList.add('hidden');
    document.getElementById('open-add-cert-btn').addEventListener('click', () => {
      addCertModal.classList.remove('hidden');
    });
    document.getElementById('add-cert-close').addEventListener('click', closeAddCertModal);
    document.getElementById('add-cert-cancel').addEventListener('click', closeAddCertModal);
    addCertModal.addEventListener('click', (event) => {
      if (event.target === addCertModal) closeAddCertModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      closeDetailModal();
      closeAddCertModal();
    });

    document.getElementById('add-cert-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const title = document.getElementById('cert-title').value.trim();
      const issuer = document.getElementById('cert-issuer').value.trim();
      const date = document.getElementById('cert-date').value.trim();
      const credId = document.getElementById('cert-id').value.trim();
      if (!title || !issuer || !date) return;

      certificates.push({
        id: `cert-${Date.now()}`,
        title,
        issuer,
        date,
        credentialId: credId || 'PENDING',
        description: `Certificate awarded by ${issuer} (${date}).`
      });

      renderCertificates();
      event.target.reset();
      closeAddCertModal();
      showToast('Certificate added to grid');
    });
  }

  function initEmailCopy() {
    const email = data.contactEmail;

    function fallbackCopy(text) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore fallback copy failures in unsupported contexts.
      }
      document.body.removeChild(textarea);
      showToast(`copied ${email}`);
    }

    function copyEmail() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email)
          .then(() => showToast(`copied ${email}`))
          .catch(() => fallbackCopy(email));
        return;
      }
      fallbackCopy(email);
    }

    ['copy-email-btn', 'hero-copy-email'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', copyEmail);
    });
  }

  function initTour() {
    const tourPrompt = document.getElementById('tour-prompt');
    const tourCursor = document.getElementById('tour-cursor');
    const tourLabel = document.getElementById('tour-cursor-label');

    function stopTour() {
      state.tourRunning = false;
      if (state.tourTimer) clearTimeout(state.tourTimer);
      if (state.tourHideTimer) clearTimeout(state.tourHideTimer);
      tourCursor.style.opacity = '0';
      state.tourHideTimer = setTimeout(() => tourCursor.classList.add('hidden'), 300);
    }

    function runTourStep(index) {
      if (!state.tourRunning || index >= data.tourSteps.length) {
        stopTour();
        showToast('tour complete');
        return;
      }

      const step = data.tourSteps[index];
      const target = document.getElementById(step.id);
      if (!target) {
        stopTour();
        return;
      }

      if (state.tourHideTimer) clearTimeout(state.tourHideTimer);
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      tourCursor.classList.remove('hidden');
      tourLabel.textContent = step.label;

      setTimeout(() => {
        if (!state.tourRunning) return;
        const rect = target.getBoundingClientRect();
        const x = Math.min(window.innerWidth - 260, Math.max(24, rect.left + 40));
        const y = Math.min(window.innerHeight - 60, Math.max(80, rect.top + 36));
        tourCursor.style.opacity = '1';
        tourCursor.style.transform = `translate(${x}px, ${y}px)`;
      }, 320);

      state.tourTimer = setTimeout(() => runTourStep(index + 1), 1900);
    }

    function startTour() {
      tourPrompt.classList.add('hidden');
      stopTour();
      if (state.tourHideTimer) clearTimeout(state.tourHideTimer);
      state.tourRunning = true;
      runTourStep(0);
    }

    document.getElementById('tour-yes').addEventListener('click', startTour);
    document.getElementById('start-tour-btn').addEventListener('click', startTour);
    document.getElementById('tour-no').addEventListener('click', () => {
      tourPrompt.classList.add('hidden');
    });
  }

  function init() {
    initTheme();
    initClock();
    initScrollProgress();
    initMobileMenu();
    initRevealObserver();
    initMarquee();
    initProjects();
    initTechStack();
    renderCertificates();
    initModals();
    initEmailCopy();
    initTour();
  }

  init();
})();
