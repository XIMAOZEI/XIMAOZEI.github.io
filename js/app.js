(function () {
  'use strict';

  const D = window.PORTFOLIO_DATA;
  if (!D) return;

  const state = {
    videoCategory: 'all',
    aigcSeries: 'all',
    ecomTab: 'aplus',
    modalVideoList: [],
    modalVideoIndex: 0,
    modalImageList: [],
    modalImageIndex: 0,
  };

  function el(tag, className, html) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-show'), 2200);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(`已复制${label}：${text}`),
        () => fallbackCopy(text, label)
      );
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(`已复制${label}：${text}`);
    } catch {
      showToast(`请手动复制${label}：${text}`);
    }
    document.body.removeChild(ta);
  }

  /* ==================== 滚动渐显 Observer ==================== */
  let revealObserver = null;
  function setupRevealObserver() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal, .reveal-head').forEach((n) => n.classList.add('is-inview'));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    observeReveals();
  }

  function observeReveals() {
    if (!revealObserver) return;
    document.querySelectorAll('.reveal:not(.is-inview), .reveal-head:not(.is-inview)').forEach((n) => {
      revealObserver.observe(n);
    });
  }

  /* ==================== 1. Hero & 数字计数 ==================== */
  function animateMetrics() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const vals = document.querySelectorAll('.metric-val[data-target]');
    const start = performance.now();
    const duration = 850;

    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      vals.forEach((node) => {
        const target = Number(node.getAttribute('data-target')) || 0;
        const prefix = node.getAttribute('data-prefix') || '';
        const suffix = node.getAttribute('data-suffix') || '';
        const cur = Math.round(target * ease);
        const formatted = target >= 1000 ? cur.toLocaleString('en-US') : String(cur);
        node.textContent = `${prefix}${formatted}${suffix}`;
      });
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function renderHero() {
    const p = D.profile;
    const container = document.getElementById('heroContent');
    container.innerHTML = `
      <div>
        <div class="hero-eyebrow hero-anim hero-anim-1">
          <span class="hero-status-dot"></span>
          <span>${esc(p.status)} · ${esc(p.experienceYears)}经验 · PORTFOLIO 2026</span>
        </div>
        <h1 class="hero-title hero-anim hero-anim-2">
          <span class="hero-name-cn">${esc(p.nameCn)}</span>
          <span class="hero-name-en">${esc(p.nameEn)}</span>
        </h1>
        <p class="hero-role hero-anim hero-anim-3">${esc(p.roleLine)} · AIGC 视觉</p>
        <p class="hero-summary hero-anim hero-anim-3">${esc(p.summary)}</p>

        <div class="hero-metrics hero-anim hero-anim-4">
          ${p.metrics
            .map(
              (m) => `
            <div class="metric-item">
              <div class="metric-val" data-target="${m.num}" data-prefix="${esc(m.prefix)}" data-suffix="${esc(m.suffix)}">${esc(m.value)}</div>
              <div class="metric-label">${esc(m.label)}</div>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="hero-cta-row hero-anim hero-anim-5">
          <a href="#videos" class="btn btn-dark">看精选作品</a>
          <a href="#resume" class="btn">看个人履历</a>
        </div>
      </div>

      <div class="hero-portrait-frame" id="heroPortraitFrame">
        <div class="hero-portrait-wrap">
          <img src="${esc(p.portrait)}" alt="${esc(p.nameCn)} 个人形象照" />
        </div>
        <div class="hero-portrait-caption">
          <span>${esc(p.brandName)} · SHENZHEN</span>
          <span>AIGC × E-COMMERCE</span>
        </div>
      </div>
    `;
    animateMetrics();
  }

  /* ==================== 横向磁吸进度条绑定 ==================== */
  function bindCarouselProgress(scroller, fillEl, counterEl, totalCount) {
    if (!scroller || !fillEl || !counterEl) return;
    const update = () => {
      const maxScroll = scroller.scrollWidth - scroller.clientWidth;
      if (maxScroll <= 4 || totalCount <= 1) {
        fillEl.style.width = '100%';
        counterEl.textContent = `${String(totalCount).padStart(2, '0')} / ${String(totalCount).padStart(2, '0')}`;
        return;
      }
      const ratio = Math.max(0, Math.min(1, scroller.scrollLeft / maxScroll));
      const minPct = 100 / totalCount;
      fillEl.style.width = `${minPct + ratio * (100 - minPct)}%`;
      const idx = Math.min(totalCount, Math.max(1, Math.round(ratio * (totalCount - 1)) + 1));
      counterEl.textContent = `${String(idx).padStart(2, '0')} / ${String(totalCount).padStart(2, '0')}`;
    };
    scroller.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ==================== 2. 动态影像（精选 8 支） ==================== */
  function renderVideoFilters() {
    const wrap = document.getElementById('videoFilters');
    const cats = [
      { key: 'all', label: '全部精选', count: D.videos.length },
      { key: 'drama', label: 'AI 剧情', count: D.videos.filter((v) => v.category === 'drama').length },
      { key: 'talking', label: 'AI 口播', count: D.videos.filter((v) => v.category === 'talking').length },
      { key: 'posing', label: 'AI 摆拍', count: D.videos.filter((v) => v.category === 'posing').length },
      { key: 'self', label: '实拍快剪', count: D.videos.filter((v) => v.category === 'self').length },
    ];
    wrap.innerHTML = cats
      .map(
        (c) => `
      <button type="button" class="pill ${state.videoCategory === c.key ? 'is-active' : ''}" data-video-cat="${c.key}">
        <span>${esc(c.label)}</span>
        <span class="pill-count">${c.count}</span>
      </button>
    `
      )
      .join('');

    wrap.querySelectorAll('[data-video-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.videoCategory = btn.getAttribute('data-video-cat');
        renderVideoFilters();
        renderVideoGrid(true);
      });
    });
  }

  function getFilteredVideos() {
    if (state.videoCategory === 'all') return D.videos;
    return D.videos.filter((v) => v.category === state.videoCategory);
  }

  function renderVideoGrid(animateSwitch) {
    const grid = document.getElementById('videoGrid');
    const list = getFilteredVideos();
    grid.innerHTML = '';
    grid.scrollLeft = 0;

    if (animateSwitch) {
      grid.classList.remove('is-switching');
      void grid.offsetWidth;
      grid.classList.add('is-switching');
    }

    list.forEach((v, idx) => {
      const card = el('article', 'video-card reveal');
      card.style.transitionDelay = `${Math.min(idx, 5) * 55}ms`;
      card.innerHTML = `
        <div class="video-stage">
          <img src="${esc(v.poster)}" alt="${esc(v.title)}" loading="lazy" />
          <video muted loop playsinline webkit-playsinline x5-playsinline x5-video-player-type="h5" preload="none"></video>
          <div class="video-overlay-top">
            <span class="video-badge">${esc(v.categoryLabel)}</span>
            <span class="video-duration">${esc(v.duration)}</span>
          </div>
          <div class="video-play-btn" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          </div>
        </div>
        <div class="video-meta">
          <h3 class="video-title">${esc(v.title)}</h3>
          <p class="video-note">${esc(v.note)}</p>
        </div>
      `;

      let hoverTimer = null;
      const vidEl = card.querySelector('video');
      card.addEventListener('mouseenter', () => {
        if (window.matchMedia('(hover: none)').matches) return;
        hoverTimer = setTimeout(() => {
          if (!vidEl.getAttribute('src')) vidEl.setAttribute('src', v.src);
          vidEl.play().then(
            () => card.classList.add('is-previewing'),
            () => {}
          );
        }, 180);
      });
      card.addEventListener('mouseleave', () => {
        clearTimeout(hoverTimer);
        card.classList.remove('is-previewing');
        if (!vidEl.paused) {
          vidEl.pause();
          vidEl.currentTime = 0;
        }
      });

      card.addEventListener('click', () => openVideoModal(list, idx));
      grid.appendChild(card);
    });

    bindCarouselProgress(
      grid,
      document.getElementById('videoCarouselFill'),
      document.getElementById('videoCarouselCounter'),
      list.length
    );
    observeReveals();
    if (animateSwitch) {
      grid.querySelectorAll('.reveal').forEach((n) => n.classList.add('is-inview'));
    }
  }

  /* ==================== 3. 视觉画廊（精选 12 张 · 3 大主题） ==================== */
  function renderAigcFilters() {
    const wrap = document.getElementById('aigcFilters');
    const pills = [
      { slug: 'all', name: '全部精选', count: D.aigcWorks.length },
      ...D.aigcSeries,
    ];
    wrap.innerHTML = pills
      .map(
        (s) => `
      <button type="button" class="pill ${state.aigcSeries === s.slug ? 'is-active' : ''}" data-series="${esc(s.slug)}">
        <span>${esc(s.name)}</span>
        <span class="pill-count">${s.count}</span>
      </button>
    `
      )
      .join('');

    wrap.querySelectorAll('[data-series]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.aigcSeries = btn.getAttribute('data-series');
        renderAigcFilters();
        renderAigcGallery(true);
      });
    });
  }

  function renderAigcGallery(animateSwitch) {
    const banner = document.getElementById('seriesBanner');
    const gallery = document.getElementById('aigcGallery');

    let items;
    if (state.aigcSeries === 'all') {
      items = D.aigcWorks;
      banner.innerHTML = `
        <div>
          <span class="series-banner-title">全部策展精选（12 张）</span>
          <span class="series-banner-desc">点击上方「电影叙事 / 奢华酒店 / 自然意境」可切换主题，点击画作赏析高清原图。</span>
        </div>
      `;
    } else {
      const sMeta = D.aigcSeries.find((s) => s.slug === state.aigcSeries);
      items = D.aigcWorks.filter((w) => w.series === state.aigcSeries);
      banner.innerHTML = `
        <div>
          <span class="series-banner-title">${esc(sMeta ? sMeta.name : '')}（${items.length} 张）</span>
          <span class="series-banner-desc">${esc(sMeta ? sMeta.desc : '')}</span>
        </div>
      `;
    }

    gallery.innerHTML = '';
    if (animateSwitch) {
      gallery.classList.remove('is-switching');
      void gallery.offsetWidth;
      gallery.classList.add('is-switching');
    }

    items.forEach((w, idx) => {
      const card = el('article', 'art-card reveal');
      card.style.transitionDelay = `${Math.min(idx, 5) * 50}ms`;
      card.innerHTML = `
        <div class="art-img-wrap">
          <img src="${esc(w.thumb)}" alt="${esc(w.title)}" width="${w.w}" height="${w.h}" loading="lazy" />
        </div>
        <div class="art-placard">
          <div>
            <div class="art-title">${esc(w.title)}</div>
            <div class="art-series-tag">${esc(w.seriesName)}</div>
          </div>
          <span class="art-index">#${String(idx + 1).padStart(2, '0')}</span>
        </div>
      `;
      card.addEventListener('click', () => {
        const modalList = items.map((item) => ({
          title: item.title,
          sub: `${item.seriesName} · ${item.w} × ${item.h}`,
          full: item.full,
          isLong: false,
        }));
        openImageModal(modalList, idx);
      });
      gallery.appendChild(card);
    });

    observeReveals();
    if (animateSwitch) {
      gallery.querySelectorAll('.reveal').forEach((n) => n.classList.add('is-inview'));
    }
  }

  /* ==================== 4. 商业落地（A+ 长页 6 + 棚拍精修 6） ==================== */
  function setupEcomTabs() {
    document.querySelectorAll('[data-ecom-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ecomTab = btn.getAttribute('data-ecom-tab');
        document.querySelectorAll('[data-ecom-tab]').forEach((b) => {
          b.classList.toggle('is-active', b.getAttribute('data-ecom-tab') === state.ecomTab);
        });
        renderCommercial(true);
      });
    });
  }

  function renderCommercial(animateSwitch) {
    const wrap = document.getElementById('commercialWrap');
    wrap.innerHTML = '';

    if (animateSwitch) {
      wrap.classList.remove('is-switching');
      void wrap.offsetWidth;
      wrap.classList.add('is-switching');
    }

    if (state.ecomTab === 'aplus') {
      const grid = el('div', 'aplus-grid');
      D.aplusWorks.forEach((item, idx) => {
        const card = el('article', 'aplus-card reveal');
        card.style.transitionDelay = `${Math.min(idx, 5) * 55}ms`;
        card.innerHTML = `
          <div class="aplus-thumb-wrap">
            <img src="${esc(item.thumb)}" alt="${esc(item.title)}" loading="lazy" />
            <span class="aplus-brand-pill">${esc(item.brand)}</span>
            <span class="aplus-scroll-hint">点击看完整长页</span>
          </div>
          <div class="aplus-body">
            <h3 class="aplus-title">${esc(item.title)}</h3>
            <p class="aplus-desc">${esc(item.desc)}</p>
          </div>
        `;
        card.addEventListener('click', () => {
          const list = D.aplusWorks.map((a) => ({
            title: `${a.brand} · ${a.title}`,
            sub: `完整详情长页 (${a.w} × ${a.h}) · 可上下滚动浏览`,
            full: a.full,
            isLong: true,
          }));
          openImageModal(list, idx);
        });
        grid.appendChild(card);
      });
      wrap.appendChild(grid);

      const status = el('div', 'carousel-status', `
        <div class="carousel-track"><div class="carousel-fill" id="aplusCarouselFill"></div></div>
        <span class="carousel-counter" id="aplusCarouselCounter">01 / ${String(D.aplusWorks.length).padStart(2, '0')}</span>
      `);
      wrap.appendChild(status);
      bindCarouselProgress(
        grid,
        document.getElementById('aplusCarouselFill'),
        document.getElementById('aplusCarouselCounter'),
        D.aplusWorks.length
      );
    } else {
      const grid = el('div', 'photo-grid');
      D.photography.forEach((item, idx) => {
        const card = el('article', 'photo-card reveal');
        card.style.transitionDelay = `${Math.min(idx, 5) * 55}ms`;
        card.innerHTML = `
          <div class="photo-thumb-wrap">
            <img src="${esc(item.thumb)}" alt="${esc(item.title)}" loading="lazy" />
          </div>
          <div class="art-placard">
            <div>
              <div class="art-title">${esc(item.title)}</div>
              <div class="art-series-tag">${esc(item.tag)}</div>
            </div>
            <span class="art-index">#${String(idx + 1).padStart(2, '0')}</span>
          </div>
        `;
        card.addEventListener('click', () => {
          const list = D.photography.map((p) => ({
            title: p.title,
            sub: `${p.tag} · ${p.w} × ${p.h}`,
            full: p.full,
            isLong: false,
          }));
          openImageModal(list, idx);
        });
        grid.appendChild(card);
      });
      wrap.appendChild(grid);
    }

    observeReveals();
    if (animateSwitch) {
      wrap.querySelectorAll('.reveal').forEach((n) => n.classList.add('is-inview'));
    }
  }

  /* ==================== 5. 个人履历（屏幕版无头像 + 手风琴细节） ==================== */
  function renderResume() {
    const p = D.profile;
    const paper = document.getElementById('resumePaper');
    paper.innerHTML = `
      <div class="resume-top">
        <img class="print-only-avatar" src="${esc(p.portrait)}" alt="${esc(p.nameCn)}" />
        <div>
          <div class="resume-name-row">
            <h3 class="resume-name">${esc(p.nameCn)}</h3>
            <span class="resume-en">${esc(p.nameEn)}</span>
          </div>
          <p class="resume-target">求职方向：<strong>${esc(p.roleLine)}</strong></p>
          <div class="resume-facts">
            <span>求职状态：${esc(p.status)}</span>
            <span>年龄：${esc(p.age)}</span>
            <span>学历：${esc(p.educationBrief)}</span>
            <span>经验：${esc(p.experienceYears)}</span>
          </div>
          <div class="resume-contact-actions">
            <a href="tel:${esc(p.phone)}" class="contact-chip" data-copy="${esc(p.phone)}" data-copy-label="手机号">
              <span>电话：${esc(p.phone)}</span>
              <span class="contact-chip-hint">拨打 / 复制</span>
            </a>
            <button type="button" class="contact-chip" data-copy="${esc(p.email)}" data-copy-label="邮箱">
              <span>邮箱：${esc(p.email)}</span>
              <span class="contact-chip-hint">复制</span>
            </button>
            <button type="button" class="contact-chip" data-copy="${esc(p.wechat)}" data-copy-label="微信号">
              <span>微信：${esc(p.wechat)}</span>
              <span class="contact-chip-hint">复制</span>
            </button>
          </div>
        </div>
        <div class="resume-qr-box" id="resumeQrTrigger" title="点击放大或下载高清二维码名片">
          <canvas id="resumeMiniQr"></canvas>
          <div class="resume-qr-label">扫码查看线上作品集<br/>点击放大 / 下载 PNG</div>
        </div>
      </div>

      <div class="resume-subhead">
        <h3>技能优势</h3>
        <div class="section-rule"></div>
        <span>SKILLS</span>
      </div>
      <div class="skills-grid">
        ${p.skills
          .map(
            (s) => `
          <div class="skill-block">
            <h4>${esc(s.title)}</h4>
            <p>${esc(s.desc)}</p>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="resume-subhead">
        <h3>工作经历</h3>
        <div class="section-rule"></div>
        <span>EXPERIENCE</span>
      </div>
      <div class="exp-list">
        ${p.experiences
          .map((exp, idx) => {
            const hasHighlights = Boolean(exp.highlights && exp.highlights.length);
            return `
          <div class="exp-card">
            <div class="exp-head">
              <h4 class="exp-role">${esc(exp.role)}</h4>
              <span class="exp-dates">${esc(exp.dates)}</span>
            </div>
            <div class="exp-company">${esc(exp.company)}</div>
            ${exp.summary ? `<p class="exp-summary">${esc(exp.summary)}</p>` : ''}
            ${
              hasHighlights
                ? `
              <button type="button" class="exp-toggle-btn" aria-expanded="false" data-exp-toggle="${idx}">
                <span>展开 ${exp.highlights.length} 项运营实操细节</span>
                <span class="exp-toggle-arrow">↓</span>
              </button>
              <div class="exp-details-panel" id="expPanel-${idx}">
                <div class="exp-details-inner">
                  <div class="exp-highlights">
                    ${exp.highlights
                      .map(
                        (h) => `
                      <div class="exp-subitem">
                        <h5>${esc(h.title)}</h5>
                        <p>${esc(h.desc)}</p>
                      </div>
                    `
                      )
                      .join('')}
                  </div>
                </div>
              </div>
            `
                : ''
            }
            ${
              exp.bullets
                ? `<ul class="exp-bullets">
                    ${exp.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}
                  </ul>`
                : ''
            }
          </div>
        `;
          })
          .join('')}
      </div>

      <div class="resume-subhead">
        <h3>在校经历与荣誉奖项</h3>
        <div class="section-rule"></div>
        <span>EDUCATION &amp; AWARDS</span>
      </div>
      <div class="exp-card">
        <div class="exp-head">
          <h4 class="exp-role">${esc(p.education.major)}</h4>
          <span class="exp-dates">${esc(p.education.dates)}</span>
        </div>
        <div class="exp-company">${esc(p.education.school)} · ${esc(p.education.role)}</div>
        <div class="edu-awards-grid">
          ${p.education.awards.map((a) => `<div class="award-item">${esc(a)}</div>`).join('')}
        </div>
      </div>

      <div class="resume-bottom-bar no-print">
        <span style="font-size:13px; color:var(--ink-secondary);">导出标准 A4 双页黑白简历，或生成专属二维码名片。</span>
        <div class="hero-cta-row">
          <button type="button" class="btn btn-accent" id="resumeBottomQrBtn">生成 / 下载二维码名片</button>
          <button type="button" class="btn btn-dark" id="resumeBottomPrintBtn">打印 / 导出 A4 PDF</button>
        </div>
      </div>
    `;

    paper.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (btn.tagName === 'A' && !/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
          e.preventDefault();
        }
        copyText(btn.getAttribute('data-copy'), btn.getAttribute('data-copy-label'));
      });
    });

    paper.querySelectorAll('[data-exp-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-exp-toggle');
        const panel = document.getElementById(`expPanel-${id}`);
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        panel.classList.toggle('is-open', !expanded);
        btn.querySelector('span').textContent = !expanded
          ? '收起运营实操细节'
          : '展开 4 项运营实操细节';
      });
    });

    document.getElementById('resumeQrTrigger').addEventListener('click', openQrModal);
    document.getElementById('resumeBottomQrBtn').addEventListener('click', openQrModal);
    document.getElementById('resumeBottomPrintBtn').addEventListener('click', () => window.print());

    if (window.AaronQR) {
      window.AaronQR.drawToCanvas(document.getElementById('resumeMiniQr'), getActiveQrUrl(), {
        size: 160,
        quiet: 2,
      });
    }
  }

  /* ==================== 6. 视频影院弹窗 ==================== */
  const videoModal = document.getElementById('videoModal');
  const modalVideoPlayer = document.getElementById('modalVideoPlayer');

  function openVideoModal(list, idx) {
    state.modalVideoList = list;
    state.modalVideoIndex = idx;
    updateVideoModal();
    videoModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function updateVideoModal() {
    const v = state.modalVideoList[state.modalVideoIndex];
    if (!v) return;
    document.getElementById('modalVideoBadge').textContent = `${v.categoryLabel} · ${v.duration}`;
    document.getElementById('modalVideoTitle').textContent = v.title;
    document.getElementById('modalVideoNote').textContent = v.note || '';
    modalVideoPlayer.poster = v.poster;
    modalVideoPlayer.src = v.src;
    modalVideoPlayer.play().catch(() => {});
  }

  function closeVideoModal() {
    videoModal.classList.remove('is-open');
    modalVideoPlayer.pause();
    modalVideoPlayer.removeAttribute('src');
    modalVideoPlayer.load();
    document.body.style.overflow = '';
  }

  document.getElementById('closeVideoModal').addEventListener('click', closeVideoModal);
  videoModal.addEventListener('click', (e) => {
    if (e.target === videoModal) closeVideoModal();
  });
  document.getElementById('prevVideoBtn').addEventListener('click', () => {
    const len = state.modalVideoList.length;
    state.modalVideoIndex = (state.modalVideoIndex - 1 + len) % len;
    updateVideoModal();
  });
  document.getElementById('nextVideoBtn').addEventListener('click', () => {
    const len = state.modalVideoList.length;
    state.modalVideoIndex = (state.modalVideoIndex + 1) % len;
    updateVideoModal();
  });

  /* ==================== 7. 图片 & A+ 长图弹窗 ==================== */
  const imageModal = document.getElementById('imageModal');
  const imageStage = document.getElementById('imageModalStage');
  const modalImageEl = document.getElementById('modalImageEl');

  function openImageModal(list, idx) {
    state.modalImageList = list;
    state.modalImageIndex = idx;
    updateImageModal();
    imageModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function updateImageModal() {
    const item = state.modalImageList[state.modalImageIndex];
    if (!item) return;
    document.getElementById('modalImageTitle').textContent = item.title;
    document.getElementById('modalImageSub').textContent = item.sub || '';
    imageStage.classList.toggle('is-long', Boolean(item.isLong));
    imageStage.classList.remove('is-zoomed');
    document.getElementById('zoomImageBtn').textContent = '1:1 放大';
    modalImageEl.src = item.full;
    modalImageEl.alt = item.title;
    imageStage.scrollTop = 0;
  }

  function closeImageModal() {
    imageModal.classList.remove('is-open');
    modalImageEl.src = '';
    document.body.style.overflow = '';
  }

  document.getElementById('closeImageModal').addEventListener('click', closeImageModal);
  imageModal.addEventListener('click', (e) => {
    if (e.target === imageModal) closeImageModal();
  });
  document.getElementById('zoomImageBtn').addEventListener('click', () => {
    const zoomed = imageStage.classList.toggle('is-zoomed');
    document.getElementById('zoomImageBtn').textContent = zoomed ? '适应窗口' : '1:1 放大';
  });
  document.getElementById('prevImageBtn').addEventListener('click', () => {
    const len = state.modalImageList.length;
    state.modalImageIndex = (state.modalImageIndex - 1 + len) % len;
    updateImageModal();
  });
  document.getElementById('nextImageBtn').addEventListener('click', () => {
    const len = state.modalImageList.length;
    state.modalImageIndex = (state.modalImageIndex + 1) % len;
    updateImageModal();
  });

  /* ==================== 8. 二维码名片弹窗 ==================== */
  const qrModal = document.getElementById('qrModal');
  const qrInput = document.getElementById('qrUrlInput');
  const qrCanvas = document.getElementById('qrModalCanvas');
  const qrTip = document.getElementById('qrLocalTip');

  function getActiveQrUrl() {
    const custom = qrInput && qrInput.value.trim();
    if (custom) return custom;
    return window.location.href.split('#')[0];
  }

  function refreshQrCanvas() {
    const url = getActiveQrUrl();
    if (!window.AaronQR) return;
    try {
      window.AaronQR.drawToCanvas(qrCanvas, url, { size: 240, quiet: 3 });
    } catch (err) {
      showToast(err.message || '二维码生成失败');
    }
    const isLocal = /^(http:\/\/)?(localhost|127\.0\.0\.1|0\.0\.0\.0)|^file:/i.test(url);
    qrTip.innerHTML = isLocal
      ? '提示：当前是<strong>本机预览地址</strong>。按项目里的《上线部署指南.md》免费拖拽上线后，把公网 HTTPS 网址填在上方，即可生成手机微信一扫即开的永久二维码！'
      : '已切换为公网链接！微信与相机可直接扫码打开作品集与简历，点击下方下载高清 PNG 即可印在简历上。';
  }

  function openQrModal() {
    if (!qrInput.value.trim()) {
      qrInput.value = window.location.href.split('#')[0];
    }
    refreshQrCanvas();
    qrModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeQrModal() {
    qrModal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.getElementById('openQrBtn').addEventListener('click', openQrModal);
  document.getElementById('closeQrModal').addEventListener('click', closeQrModal);
  qrModal.addEventListener('click', (e) => {
    if (e.target === qrModal) closeQrModal();
  });
  document.getElementById('qrRegenBtn').addEventListener('click', refreshQrCanvas);
  qrInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') refreshQrCanvas();
  });
  document.getElementById('copyQrUrlBtn').addEventListener('click', () => {
    copyText(getActiveQrUrl(), '作品集链接');
  });
  document.getElementById('downloadQrPngBtn').addEventListener('click', () => {
    if (!window.AaronQR) return;
    const url = getActiveQrUrl();
    const dataUrl = window.AaronQR.exportCardPng(url, `${D.profile.nameCn} · ${D.profile.nameEn}`, D.profile.roleLine);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = '陈耀隆-作品集二维码名片.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('已下载高清二维码名片 PNG');
  });

  /* ==================== 9. 顶部进度线 + 桌面肖像微视差 + ScrollSpy ==================== */
  document.getElementById('printResumeBtn').addEventListener('click', () => window.print());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (videoModal.classList.contains('is-open')) closeVideoModal();
      if (imageModal.classList.contains('is-open')) closeImageModal();
      if (qrModal.classList.contains('is-open')) closeQrModal();
    } else if (imageModal.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') document.getElementById('prevImageBtn').click();
      if (e.key === 'ArrowRight') document.getElementById('nextImageBtn').click();
    } else if (videoModal.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') document.getElementById('prevVideoBtn').click();
      if (e.key === 'ArrowRight') document.getElementById('nextVideoBtn').click();
    }
  });

  function setupScrollEffects() {
    const bar = document.getElementById('scrollProgress');
    const portrait = document.getElementById('heroPortraitFrame');
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        if (bar) bar.style.width = `${pct.toFixed(2)}%`;

        if (portrait && window.innerWidth > 768) {
          const offset = Math.min(16, window.scrollY * 0.03);
          portrait.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const sections = ['videos', 'aigc', 'commercial', 'resume']
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const allLinks = document.querySelectorAll('.nav-link[data-section]');
    if ('IntersectionObserver' in window) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              allLinks.forEach((lnk) => {
                lnk.classList.toggle('is-active', lnk.getAttribute('data-section') === id);
              });
            }
          });
        },
        { rootMargin: '-22% 0px -62% 0px' }
      );
      sections.forEach((s) => spy.observe(s));
    }
  }

  /* ==================== 初始化 ==================== */
  renderHero();
  setupRevealObserver();
  renderVideoFilters();
  renderVideoGrid(false);
  renderAigcFilters();
  renderAigcGallery(false);
  setupEcomTabs();
  renderCommercial(false);
  renderResume();
  setupScrollEffects();
})();
