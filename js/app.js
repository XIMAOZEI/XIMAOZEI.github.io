(function () {
  'use strict';

  var D = window.PORTFOLIO_DATA;
  if (!D) return;

  var page = document.body.getAttribute('data-page') || 'home';
  var ARCHIVE = window.GALLERY_ARCHIVE || null;
  var PREVIEW_IDS = ['santorini-04', 'ritz-carlton-01', 'white-tea-06', 'rainy-forest-02'];

  var state = {
    videoCategory: 'all',
    ecomTab: 'aplus',
    galleryFilter: 'all',
    modalVideoList: [],
    modalVideoIndex: 0,
    modalImageList: [],
    modalImageIndex: 0,
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var toastTimer = null;
  function showToast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-show'); }, 2200);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast('已复制' + label + '：' + text); },
        function () { fallbackCopy(text, label); }
      );
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('已复制' + label + '：' + text);
    } catch (err) {
      showToast('请手动复制' + label + '：' + text);
    }
    document.body.removeChild(ta);
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  var revealObserver = null;
  function setupReveal() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(function (n) { n.classList.add('is-inview'); });
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    observeReveals();
  }

  function observeReveals() {
    if (!revealObserver) return;
    document.querySelectorAll('.reveal:not(.is-inview)').forEach(function (n) {
      revealObserver.observe(n);
    });
  }

  function liveUrl() {
    try {
      var u = new URL(window.location.href);
      u.hash = '';
      u.search = '';
      u.pathname = u.pathname.replace(/\/(?:index|gallery)\.html$/i, '/');
      if (!u.pathname) u.pathname = '/';
      return u.toString();
    } catch (err) {
      return window.location.href.split('#')[0];
    }
  }

  function renderHero() {
    var root = document.getElementById('heroContent');
    if (!root) return;
    var p = D.profile;
    var portrait = p.portraitHero || p.portrait;
    var kicker = p.status + (p.city ? ' · ' + p.city : '');
    root.innerHTML =
      '<div class="hero-row">' +
        '<figure class="hero-photo">' +
          '<img src="' + esc(portrait) + '" alt="' + esc(p.nameCn) + ' 肖像" width="960" height="960" />' +
        '</figure>' +
        '<div class="hero-copy">' +
          '<p class="hero-kicker"><span class="accent-pill">' + esc(p.brandName || '视觉交付') + '</span><span class="dot" aria-hidden="true"></span><span>' + esc(kicker) + '</span></p>' +
          '<h1 class="hero-name" id="hero-name">' + esc(p.nameCn) + '</h1>' +
          '<p class="hero-en">' + esc(p.nameEn) + '</p>' +
          '<p class="hero-role">' + esc(p.roleLine) + '</p>' +
          '<p class="hero-lead">' + esc(p.summaryShort || p.summary) + '</p>' +
          '<ul class="hero-stats">' +
            p.metrics.map(function (m) {
              return '<li><b>' + esc(m.value) + '</b><span>' + esc(m.short || m.label) + '</span></li>';
            }).join('') +
          '</ul>' +
          '<div class="hero-actions">' +
            '<button type="button" class="btn btn-accent" data-open-qr>扫码</button>' +
            '<button type="button" class="btn btn-ink" data-print>PDF</button>' +
            '<a class="btn" href="mailto:' + esc(p.email) + '">联系</a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* Poster until a card is hovered, focused, or clearly in view.
     Phone plays one preview; desktop plays two or three. Never the whole grid. */
  var preview = (function () {
    var items = [];
    var observer = null;
    var timer = null;
    var hold = { modal: false, hidden: false };
    var reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    function reduced() { return reducedQuery.matches; }

    function cap() {
      if (window.matchMedia('(max-width: 719px)').matches) return 1;
      if (window.matchMedia('(min-width: 1100px)').matches) return 3;
      return 2;
    }

    function hoverOk() {
      return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    }

    function blocked() {
      return reduced() || hold.modal || hold.hidden || document.hidden;
    }

    function stop(item) {
      item.el.classList.remove('is-previewing');
      var v = item.video;
      if (!v) return;
      if (!v.paused) v.pause();
      if (v.getAttribute('src')) {
        v.removeAttribute('src');
        try { v.load(); } catch (err) {}
      }
    }

    function start(item) {
      var v = item.video;
      if (!v || blocked()) return;
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      if (!v.getAttribute('src')) v.setAttribute('src', item.src);
      var pending = v.play();
      if (pending && pending.then) {
        pending.then(function () {
          if (!item.active || blocked()) {
            stop(item);
            return;
          }
          item.el.classList.add('is-previewing');
        }, function () {
          item.active = false;
          item.el.classList.remove('is-previewing');
        });
      }
    }

    function sync() {
      if (blocked()) {
        items.forEach(function (item) {
          item.active = false;
          stop(item);
        });
        return;
      }
      var ranked = items.filter(function (item) {
        return item.hot || item.ratio >= 0.66;
      });
      ranked.sort(function (a, b) {
        var ah = a.hot ? 1 : 0;
        var bh = b.hot ? 1 : 0;
        if (ah !== bh) return bh - ah;
        if (a.ratio !== b.ratio) return b.ratio - a.ratio;
        return a.index - b.index;
      });
      var chosen = {};
      ranked.slice(0, cap()).forEach(function (item) { chosen[item.index] = true; });
      items.forEach(function (item) {
        var on = Boolean(chosen[item.index]);
        if (on && !item.active) {
          item.active = true;
          start(item);
        } else if (!on) {
          item.active = false;
          stop(item);
        }
      });
    }

    function request(immediate) {
      clearTimeout(timer);
      if (immediate) sync();
      else timer = setTimeout(sync, 240);
    }

    function markHot(item) {
      item.hot = item.hover || item.focus;
    }

    function watch(cards) {
      if (observer) observer.disconnect();
      observer = null;
      items.forEach(stop);
      items = [];
      if (!cards || !cards.length) return;
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            var item = null;
            for (var i = 0; i < items.length; i++) {
              if (items[i].el === entry.target) item = items[i];
            }
            if (!item) return;
            item.ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
          });
          request(false);
        }, { threshold: [0, 0.25, 0.5, 0.66, 0.85, 1] });
      }
      cards.forEach(function (card, index) {
        var item = {
          el: card,
          video: card.querySelector('video'),
          src: card.getAttribute('data-preview-src') || '',
          ratio: 0,
          hover: false,
          focus: false,
          hot: false,
          active: false,
          index: index,
        };
        items.push(item);
        if (observer) observer.observe(card);
        card.addEventListener('mouseenter', function () {
          if (!hoverOk()) return;
          item.hover = true;
          markHot(item);
          request(true);
        });
        card.addEventListener('mouseleave', function () {
          item.hover = false;
          markHot(item);
          request(true);
        });
        card.addEventListener('focusin', function () {
          item.focus = true;
          markHot(item);
          request(true);
        });
        card.addEventListener('focusout', function () {
          item.focus = false;
          markHot(item);
          request(true);
        });
      });
      request(false);
    }

    function setHold(key, on) {
      hold[key] = Boolean(on);
      request(true);
    }

    if (reducedQuery.addEventListener) {
      reducedQuery.addEventListener('change', function () { request(true); });
    }
    document.addEventListener('visibilitychange', function () {
      setHold('hidden', document.hidden);
    });
    window.addEventListener('resize', function () { request(false); });

    return { watch: watch, setHold: setHold };
  })();

  var skeletonObserver = null;
  function ensureSkeletonObserver() {
    if (skeletonObserver || !('IntersectionObserver' in window)) return;
    skeletonObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add('is-loading');
        else entry.target.classList.remove('is-loading');
      });
    }, { rootMargin: '180px 0px', threshold: 0.01 });
  }

  function armSkeleton(img) {
    var frame = img.closest ? img.closest('.skel') : null;
    if (!frame) return;
    var done = function () {
      frame.classList.add('is-ready');
      frame.classList.remove('is-loading');
      if (skeletonObserver) skeletonObserver.unobserve(frame);
    };
    if (img.complete && img.naturalWidth > 0) {
      done();
      return;
    }
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
    ensureSkeletonObserver();
    if (skeletonObserver) skeletonObserver.observe(frame);
    else frame.classList.add('is-loading');
  }

  function armSkeletons(root) {
    if (!root) return;
    root.querySelectorAll('.skel img').forEach(armSkeleton);
  }

  function bindCarousel(scroller, fillEl, counterEl, total) {
    if (!scroller || !fillEl || !counterEl) return;
    var update = function () {
      var maxScroll = scroller.scrollWidth - scroller.clientWidth;
      if (maxScroll <= 4 || total <= 1) {
        fillEl.style.width = '100%';
        counterEl.textContent = pad(total) + ' / ' + pad(total);
        return;
      }
      var ratio = Math.max(0, Math.min(1, scroller.scrollLeft / maxScroll));
      var minPct = 100 / total;
      fillEl.style.width = (minPct + ratio * (100 - minPct)) + '%';
      var idx = Math.min(total, Math.max(1, Math.round(ratio * (total - 1)) + 1));
      counterEl.textContent = pad(idx) + ' / ' + pad(total);
    };
    scroller.addEventListener('scroll', update, { passive: true });
    update();
  }

  function videoCats() {
    var defs = (D.site && D.site.videoFilters) || [
      { key: 'all', label: '全部' },
      { key: 'drama', label: '剧情' },
      { key: 'talking', label: '口播' },
      { key: 'posing', label: '摆拍' },
      { key: 'self', label: '实拍' },
    ];
    return defs.map(function (c) {
      var count = c.key === 'all'
        ? D.videos.length
        : D.videos.filter(function (v) { return v.category === c.key; }).length;
      return { key: c.key, label: c.label, count: count };
    });
  }

  function filteredVideos() {
    if (state.videoCategory === 'all') return D.videos;
    return D.videos.filter(function (v) { return v.category === state.videoCategory; });
  }

  function renderVideoFilters() {
    var wrap = document.getElementById('videoFilters');
    if (!wrap) return;
    wrap.innerHTML = videoCats().map(function (c) {
      return '<button type="button" class="pill' + (state.videoCategory === c.key ? ' is-active' : '') + '" data-video-cat="' + esc(c.key) + '" aria-pressed="' + (state.videoCategory === c.key) + '"><span>' + esc(c.label) + '</span><span class="pill-count">' + c.count + '</span></button>';
    }).join('');
    wrap.querySelectorAll('[data-video-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.videoCategory = btn.getAttribute('data-video-cat');
        renderVideoFilters();
        renderVideoGrid(true);
      });
    });
  }

  function renderVideoGrid(animateSwitch) {
    var grid = document.getElementById('videoGrid');
    if (!grid) return;
    var list = filteredVideos();
    grid.innerHTML = '';
    grid.scrollLeft = 0;
    if (animateSwitch) {
      grid.classList.remove('is-switching');
      void grid.offsetWidth;
      grid.classList.add('is-switching');
    }
    list.forEach(function (v, idx) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'reel';
      card.setAttribute('data-preview-src', v.src);
      card.setAttribute('aria-label', '播放 ' + v.title);
      card.innerHTML =
        '<span class="reel-shot skel">' +
          '<img src="' + esc(v.poster) + '" alt="" width="' + esc(v.w) + '" height="' + esc(v.h) + '" loading="lazy" />' +
          '<video muted loop playsinline webkit-playsinline preload="none" poster="' + esc(v.poster) + '" aria-hidden="true" tabindex="-1"></video>' +
          '<span class="reel-top"><span class="badge">' + esc(v.categoryLabel.replace(/^AI\s*/, '').replace(/类$/, '')) + '</span><span class="dur">' + esc(v.duration) + '</span></span>' +
          '<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>' +
          '<span class="reel-title">' + esc(v.title) + '</span>' +
        '</span>';
      card.addEventListener('click', function () { openVideoModal(list, idx); });
      grid.appendChild(card);
    });
    armSkeletons(grid);
    preview.watch(Array.prototype.slice.call(grid.querySelectorAll('.reel')));
    bindCarousel(grid, document.getElementById('videoCarouselFill'), document.getElementById('videoCarouselCounter'), list.length);
  }

  function renderTeaser() {
    var root = document.getElementById('galleryTeaser');
    if (!root) return;
    var byId = {};
    (D.aigcWorks || []).forEach(function (w) { byId[w.id] = w; });
    var picks = PREVIEW_IDS.map(function (id) { return byId[id]; }).filter(Boolean);
    var total = ARCHIVE && ARCHIVE.works ? ARCHIVE.works.length : (D.aigcWorks || []).length;
    var enter = (D.site && D.site.sections && D.site.sections.visual && D.site.sections.visual.enter) || '进入画廊';
    root.innerHTML =
      '<div class="teaser-row">' +
        picks.map(function (w) {
          return '<a class="teaser-card skel" href="gallery.html#work-' + esc(w.id) + '">' +
            '<img src="' + esc(w.thumb) + '" alt="' + esc(w.title) + '" width="' + esc(w.w) + '" height="' + esc(w.h) + '" loading="lazy" />' +
            '<span>' + esc(w.title) + '</span></a>';
        }).join('') +
      '</div>' +
      '<a class="teaser-open" href="gallery.html"><span>' + esc(enter) + '</span><span>全部 ' + total + ' 张 →</span></a>';
    armSkeletons(root);
  }

  function setupEcomTabs() {
    var wrap = document.getElementById('ecomTabs');
    if (!wrap) return;
    var spec = (D.site && D.site.commercialTabs) || [
      { key: 'aplus', label: 'A+ 长页' },
      { key: 'photo', label: '棚拍精修' },
    ];
    var tabs = spec.map(function (t) {
      var count = t.key === 'photo' ? D.photography.length : D.aplusWorks.length;
      return { key: t.key, label: t.label, count: count };
    });
    wrap.innerHTML = tabs.map(function (t) {
      var on = state.ecomTab === t.key;
      return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'is-active' : '') + '" data-ecom-tab="' + t.key + '">' + esc(t.label) + ' <span>' + t.count + '</span></button>';
    }).join('');
    wrap.querySelectorAll('[data-ecom-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.ecomTab = btn.getAttribute('data-ecom-tab');
        wrap.querySelectorAll('[data-ecom-tab]').forEach(function (b) {
          var on = b.getAttribute('data-ecom-tab') === state.ecomTab;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', String(on));
        });
        renderCommercial(true);
      });
    });
  }

  function renderCommercial(animateSwitch) {
    var wrap = document.getElementById('commercialWrap');
    if (!wrap) return;
    wrap.innerHTML = '';
    if (animateSwitch) {
      wrap.classList.remove('is-switching');
      void wrap.offsetWidth;
      wrap.classList.add('is-switching');
    }
    if (state.ecomTab === 'aplus') {
      var row = document.createElement('div');
      row.className = 'deal-row';
      D.aplusWorks.forEach(function (item, idx) {
        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'deal';
        card.innerHTML =
          '<span class="deal-shot skel"><img src="' + esc(item.thumb) + '" alt="" loading="lazy" /><span class="deal-tag">' + esc(item.brand) + '</span></span>' +
          '<h3>' + esc(item.title) + '</h3>' +
          '<p>' + esc(item.desc) + '</p>';
        card.addEventListener('click', function () {
          openImageModal(D.aplusWorks.map(function (a) {
            return { title: a.brand + ' · ' + a.title, sub: '完整详情长页 · 可上下滚动', full: a.full, isLong: true };
          }), idx);
        });
        row.appendChild(card);
      });
      wrap.appendChild(row);
      var status = document.createElement('div');
      status.className = 'scroller-status deal-status';
      status.innerHTML = '<div class="scroller-track"><div class="scroller-fill" id="aplusFill"></div></div><span id="aplusCounter"></span>';
      wrap.appendChild(status);
      bindCarousel(row, document.getElementById('aplusFill'), document.getElementById('aplusCounter'), D.aplusWorks.length);
      armSkeletons(wrap);
    } else {
      var grid = document.createElement('div');
      grid.className = 'deal-row';
      D.photography.forEach(function (item, idx) {
        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'deal';
        card.innerHTML =
          '<span class="deal-shot skel"><img src="' + esc(item.thumb) + '" alt="" loading="lazy" /><span class="deal-tag">' + esc(item.tag) + '</span></span>' +
          '<h3>' + esc(item.title) + '</h3>';
        card.addEventListener('click', function () {
          openImageModal(D.photography.map(function (p) {
            return { title: p.title, sub: p.tag + ' · ' + p.w + ' × ' + p.h, full: p.full, isLong: false };
          }), idx);
        });
        grid.appendChild(card);
      });
      wrap.appendChild(grid);
      var photoStatus = document.createElement('div');
      photoStatus.className = 'scroller-status deal-status';
      photoStatus.innerHTML = '<div class="scroller-track"><div class="scroller-fill" id="photoFill"></div></div><span id="photoCounter"></span>';
      wrap.appendChild(photoStatus);
      bindCarousel(grid, document.getElementById('photoFill'), document.getElementById('photoCounter'), D.photography.length);
      armSkeletons(wrap);
    }
  }

  function renderResume() {
    var paper = document.getElementById('resumePaper');
    if (!paper) return;
    var p = D.profile;
    var wxName = p.wechatName || '吸猫贼';
    var labels = (D.site && D.site.resumeLabels) || {};
    function lab(key, fallback) {
      return esc(labels[key] || fallback);
    }
    paper.innerHTML =
      '<div class="resume-top">' +
        '<img class="print-only-avatar" src="' + esc(p.portrait) + '" alt="' + esc(p.nameCn) + '" />' +
        '<div>' +
          '<div class="resume-name-row"><h3 class="resume-name">' + esc(p.nameCn) + '</h3><span class="resume-en">' + esc(p.nameEn) + '</span></div>' +
          '<p class="resume-target">' + lab('direction', '方向：') + '<strong>' + esc(p.roleLine) + '</strong></p>' +
          '<p class="resume-lead">' + esc(p.summary) + '</p>' +
          '<div class="resume-facts">' +
            '<span>' + esc(p.status) + '</span><span>' + esc(p.age) + '</span><span>' + lab('educationPrefix', '学历 ') + esc(p.educationBrief) + '</span><span>' + lab('experiencePrefix', '经验 ') + esc(p.experienceYears) + '</span>' +
          '</div>' +
          '<div class="resume-contact-actions">' +
            '<a class="contact-chip" href="tel:' + esc(p.phone) + '" data-copy="' + esc(p.phone) + '" data-copy-label="手机号"><span>' + esc(p.phone) + '</span><span class="contact-chip-hint">拨打 / 复制</span></a>' +
            '<a class="contact-chip" href="mailto:' + esc(p.email) + '" data-copy="' + esc(p.email) + '" data-copy-label="邮箱"><span>' + esc(p.email) + '</span><span class="contact-chip-hint">写信 / 复制</span></a>' +
            '<button type="button" class="contact-chip" data-copy="' + esc(p.wechat) + '" data-copy-label="微信号"><span>微信 ' + esc(wxName) + '</span><span class="contact-chip-hint">' + esc(p.wechat) + '</span></button>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="resume-qr-box" id="resumeQrTrigger">' +
          '<canvas id="resumeMiniQr"></canvas>' +
          '<span class="resume-qr-label">扫码打开线上作品集<br/>点击放大或下载</span>' +
        '</button>' +
      '</div>' +
      '<div class="resume-subhead"><h3>' + lab('skills', '技能') + '</h3><span>' + lab('skillsEn', 'Skills') + '</span></div>' +
      '<div class="skills-grid">' +
        p.skills.map(function (s) {
          return '<div class="skill-block"><h4>' + esc(s.title) + '</h4><p>' + esc(s.desc) + '</p></div>';
        }).join('') +
      '</div>' +
      '<div class="resume-subhead"><h3>' + lab('experience', '经历') + '</h3><span>' + lab('experienceEn', 'Experience') + '</span></div>' +
      '<div class="exp-list">' +
        p.experiences.map(function (exp, idx) {
          var highlights = exp.highlights || [];
          return '<div class="exp-card">' +
            '<div class="exp-head"><h4 class="exp-role">' + esc(exp.role) + '</h4><span class="exp-dates">' + esc(exp.dates) + '</span></div>' +
            '<div class="exp-company">' + esc(exp.company) + '</div>' +
            (exp.summary ? '<p class="exp-summary">' + esc(exp.summary) + '</p>' : '') +
            (highlights.length
              ? '<button type="button" class="exp-toggle-btn" aria-expanded="false" data-exp-toggle="' + idx + '" data-count="' + highlights.length + '">展开 ' + highlights.length + ' 项细节</button>' +
                '<div class="exp-details-panel" id="expPanel-' + idx + '"><div class="exp-details-inner"><div class="exp-highlights">' +
                  highlights.map(function (h) {
                    return '<div class="exp-subitem"><h5>' + esc(h.title) + '</h5><p>' + esc(h.desc) + '</p></div>';
                  }).join('') +
                '</div></div></div>'
              : '') +
            (exp.bullets
              ? '<ul class="exp-bullets">' + exp.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>'
              : '') +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="resume-subhead"><h3>' + lab('education', '教育') + '</h3><span>' + lab('educationEn', 'Education') + '</span></div>' +
      '<div class="exp-card">' +
        '<div class="exp-head"><h4 class="exp-role">' + esc(p.education.major) + '</h4><span class="exp-dates">' + esc(p.education.dates) + '</span></div>' +
        '<div class="exp-company">' + esc(p.education.school) + ' · ' + esc(p.education.role) + '</div>' +
        '<div class="edu-awards-grid">' + p.education.awards.map(function (a) { return '<div class="award-item">' + esc(a) + '</div>'; }).join('') + '</div>' +
      '</div>' +
      '<div class="resume-bottom-bar no-print">' +
        '<p>导出 A4，或生成扫码名片。</p>' +
        '<div class="hero-actions">' +
          '<button type="button" class="btn btn-accent" data-open-qr>扫码</button>' +
          '<button type="button" class="btn btn-ink" data-print>PDF</button>' +
        '</div>' +
      '</div>';

    paper.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        var mobile = /Mobi|Android|iPhone/i.test(navigator.userAgent);
        if (btn.tagName === 'A' && !mobile) e.preventDefault();
        copyText(btn.getAttribute('data-copy'), btn.getAttribute('data-copy-label'));
      });
    });

    paper.querySelectorAll('[data-exp-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-exp-toggle');
        var count = btn.getAttribute('data-count');
        var panel = document.getElementById('expPanel-' + id);
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        panel.classList.toggle('is-open', !expanded);
        btn.textContent = expanded ? ('展开 ' + count + ' 项细节') : '收起细节';
      });
    });

    var qrTrigger = document.getElementById('resumeQrTrigger');
    if (qrTrigger) qrTrigger.addEventListener('click', openQrModal);
    if (window.AaronQR) {
      var canvas = document.getElementById('resumeMiniQr');
      if (canvas) window.AaronQR.drawToCanvas(canvas, liveUrl(), { size: 160, quiet: 2, fg: '#1a2332' });
    }
  }

  function archiveWorks() {
    if (!ARCHIVE || !ARCHIVE.works) return [];
    var titles = {};
    (D.aigcWorks || []).forEach(function (w) { titles[w.id] = w.title; });
    return ARCHIVE.works.map(function (w) {
      return {
        id: w.id,
        series: w.series,
        seriesName: w.seriesName,
        title: titles[w.id] || w.title,
        thumb: w.thumb,
        full: w.full,
        w: w.w,
        h: w.h,
        curated: Boolean(titles[w.id] || w.curated),
      };
    });
  }

  function galleryItems() {
    var all = archiveWorks();
    if (state.galleryFilter === 'curated') return all.filter(function (w) { return w.curated; });
    if (state.galleryFilter === 'all') return all;
    return all.filter(function (w) { return w.series === state.galleryFilter; });
  }

  function renderGalleryFilters() {
    var wrap = document.getElementById('galleryFilters');
    if (!wrap || !ARCHIVE) return;
    var all = archiveWorks();
    var curatedCount = all.filter(function (w) { return w.curated; }).length;
    var pills = [{ slug: 'all', short: '全部', count: all.length }];
    if (curatedCount) pills.push({ slug: 'curated', short: '精选', count: curatedCount });
    (ARCHIVE.series || []).forEach(function (s) {
      pills.push({ slug: s.slug, short: s.short || s.name, count: s.count });
    });
    wrap.innerHTML = pills.map(function (s) {
      var on = state.galleryFilter === s.slug;
      return '<button type="button" class="pill' + (on ? ' is-active' : '') + '" data-series="' + esc(s.slug) + '" aria-pressed="' + on + '"><span>' + esc(s.short) + '</span><span class="pill-count">' + s.count + '</span></button>';
    }).join('');
    wrap.querySelectorAll('[data-series]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.galleryFilter = btn.getAttribute('data-series');
        if (window.history && history.replaceState) {
          history.replaceState(null, '', state.galleryFilter === 'all' ? location.pathname : '#' + state.galleryFilter);
        }
        renderGalleryFilters();
        renderGalleryWall(true);
      });
    });
  }

  function renderGalleryWall(animateSwitch) {
    var wall = document.getElementById('galleryWall');
    var status = document.getElementById('galleryStatus');
    var intro = document.getElementById('galleryIntro');
    if (!wall) return;
    var all = archiveWorks();
    var items = galleryItems();
    if (intro) {
      intro.textContent = '共 ' + all.length + ' 张商业视觉。按系列筛选，点开看大图。';
    }
    if (status) {
      var label = '全部';
      if (state.galleryFilter === 'curated') label = '精选';
      else if (state.galleryFilter !== 'all' && ARCHIVE) {
        var meta = (ARCHIVE.series || []).filter(function (s) { return s.slug === state.galleryFilter; })[0];
        label = meta ? (meta.short || meta.name) : state.galleryFilter;
      }
      status.textContent = '正在看 ' + label + ' · ' + items.length + ' 张';
    }
    wall.innerHTML = '';
    if (animateSwitch) {
      wall.classList.remove('is-switching');
      void wall.offsetWidth;
      wall.classList.add('is-switching');
    }
    var list = items.map(function (item) {
      return {
        title: item.title,
        sub: item.seriesName + ' · ' + item.w + ' × ' + item.h,
        full: item.full,
        isLong: false,
      };
    });
    items.forEach(function (w, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shot';
      btn.id = 'work-' + w.id;
      var ratio = (Number(w.w) > 0 && Number(w.h) > 0) ? (Number(w.w) + '/' + Number(w.h)) : '3/4';
      btn.innerHTML =
        '<span class="shot-body">' +
          '<span class="shot-frame skel"><img style="--ar: ' + ratio + '" src="' + esc(w.thumb) + '" alt="' + esc(w.title) + '" width="' + esc(w.w) + '" height="' + esc(w.h) + '" loading="' + (idx < 4 ? 'eager' : 'lazy') + '" /></span>' +
          '<span class="shot-meta"><span class="shot-title">' + esc(w.title) + '</span><span class="shot-series">' + esc(w.seriesName) + '</span></span>' +
        '</span>';
      btn.addEventListener('click', function () { openImageModal(list, idx); });
      wall.appendChild(btn);
    });
    armSkeletons(wall);
    layoutMasonry();
    bindMasonry(wall);
  }

  var masonryWidth = -1;
  var masonryObserver = null;

  function layoutMasonry() {
    var wall = document.getElementById('galleryWall');
    if (!wall) return;
    var styles = getComputedStyle(wall);
    var gap = parseFloat(styles.getPropertyValue('--masonry-gap'));
    if (!gap && gap !== 0) gap = 12;
    wall.querySelectorAll('.shot').forEach(function (item) {
      var body = item.querySelector('.shot-body');
      if (!body) return;
      var h = body.getBoundingClientRect().height;
      var span = Math.max(1, Math.ceil(h + gap));
      item.style.setProperty('--span', String(span));
    });
  }

  function bindMasonry(wall) {
    masonryWidth = -1;
    layoutMasonry();
    if (masonryObserver) masonryObserver.disconnect();
    if ('ResizeObserver' in window) {
      masonryObserver = new ResizeObserver(function () {
        var w = wall.clientWidth;
        if (w === masonryWidth) return;
        masonryWidth = w;
        layoutMasonry();
      });
      masonryObserver.observe(wall);
    }
    wall.querySelectorAll('.shot-frame img').forEach(function (img) {
      if (img.complete) return;
      img.addEventListener('load', layoutMasonry, { once: true });
    });
  }

  function readGalleryHash() {
    var raw = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    if (!raw) return;
    if (raw.indexOf('work-') === 0) {
      var id = raw.slice(5);
      var all = archiveWorks();
      var idx = -1;
      for (var i = 0; i < all.length; i++) if (all[i].id === id) idx = i;
      if (idx >= 0) {
        var list = all.map(function (item) {
          return { title: item.title, sub: item.seriesName + ' · ' + item.w + ' × ' + item.h, full: item.full, isLong: false };
        });
        openImageModal(list, idx);
        if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
      }
      return;
    }
    var known = raw === 'curated' || raw === 'all';
    if (!known && ARCHIVE) {
      known = (ARCHIVE.series || []).some(function (s) { return s.slug === raw; });
    }
    if (known) state.galleryFilter = raw === 'all' ? 'all' : raw;
  }

  /* Video modal */
  var videoModal = document.getElementById('videoModal');
  var modalVideoPlayer = document.getElementById('modalVideoPlayer');

  function syncModalHold() {
    preview.setHold('modal', Boolean(document.querySelector('.modal.is-open')));
  }

  function openVideoModal(list, idx) {
    if (!videoModal) return;
    state.modalVideoList = list;
    state.modalVideoIndex = idx;
    videoModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    syncModalHold();
    updateVideoModal();
  }

  function updateVideoModal() {
    var v = state.modalVideoList[state.modalVideoIndex];
    if (!v || !modalVideoPlayer) return;
    var badge = document.getElementById('modalVideoBadge');
    var title = document.getElementById('modalVideoTitle');
    var note = document.getElementById('modalVideoNote');
    if (badge) badge.textContent = v.categoryLabel + ' · ' + v.duration;
    if (title) title.textContent = v.title;
    if (note) note.textContent = v.note || '';
    modalVideoPlayer.poster = v.poster;
    modalVideoPlayer.src = v.src;
    modalVideoPlayer.play().catch(function () {});
  }

  function closeVideoModal() {
    if (!videoModal) return;
    videoModal.classList.remove('is-open');
    if (modalVideoPlayer) {
      modalVideoPlayer.pause();
      modalVideoPlayer.removeAttribute('src');
      modalVideoPlayer.load();
    }
    if (!document.querySelector('.modal.is-open')) document.body.style.overflow = '';
    syncModalHold();
  }

  function stepVideo(dir) {
    var len = state.modalVideoList.length;
    if (!len) return;
    state.modalVideoIndex = (state.modalVideoIndex + dir + len) % len;
    updateVideoModal();
  }

  /* Image modal */
  var imageModal = document.getElementById('imageModal');
  var imageStage = document.getElementById('imageModalStage');
  var modalImageEl = document.getElementById('modalImageEl');

  function openImageModal(list, idx) {
    if (!imageModal) return;
    state.modalImageList = list;
    state.modalImageIndex = idx;
    updateImageModal();
    imageModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    syncModalHold();
  }

  function updateImageModal() {
    var item = state.modalImageList[state.modalImageIndex];
    if (!item || !modalImageEl) return;
    var title = document.getElementById('modalImageTitle');
    var sub = document.getElementById('modalImageSub');
    var len = state.modalImageList.length;
    if (title) title.textContent = item.title;
    if (sub) sub.textContent = (item.sub || '') + (len > 1 ? ' · ' + (state.modalImageIndex + 1) + ' / ' + len : '');
    if (imageStage) {
      imageStage.classList.toggle('is-long', Boolean(item.isLong));
      imageStage.classList.remove('is-zoomed');
      imageStage.scrollTop = 0;
    }
    var zoomBtn = document.getElementById('zoomImageBtn');
    if (zoomBtn) zoomBtn.textContent = '1:1';
    modalImageEl.src = item.full;
    modalImageEl.alt = item.title;
  }

  function closeImageModal() {
    if (!imageModal) return;
    imageModal.classList.remove('is-open');
    if (modalImageEl) modalImageEl.src = '';
    if (!document.querySelector('.modal.is-open')) document.body.style.overflow = '';
    syncModalHold();
  }

  function stepImage(dir) {
    var len = state.modalImageList.length;
    if (!len) return;
    state.modalImageIndex = (state.modalImageIndex + dir + len) % len;
    updateImageModal();
  }

  function bindSwipe(node, onLeft, onRight) {
    if (!node) return;
    var startX = 0;
    var startY = 0;
    node.addEventListener('touchstart', function (e) {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      startX = e.changedTouches[0].clientX;
      startY = e.changedTouches[0].clientY;
    }, { passive: true });
    node.addEventListener('touchend', function (e) {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      if (node.classList && node.classList.contains('is-zoomed')) return;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) onLeft(); else onRight();
    }, { passive: true });
  }

  /* QR */
  var qrModal = document.getElementById('qrModal');
  var qrInput = document.getElementById('qrUrlInput');
  var qrCanvas = document.getElementById('qrModalCanvas');
  var qrTip = document.getElementById('qrLocalTip');

  function activeQrUrl() {
    var custom = qrInput && qrInput.value.trim();
    if (custom) return custom;
    return liveUrl();
  }

  function refreshQr() {
    if (!window.AaronQR || !qrCanvas) return;
    var url = activeQrUrl();
    try {
      window.AaronQR.drawToCanvas(qrCanvas, url, { size: 240, quiet: 3, fg: '#1a2332', bg: '#ffffff' });
    } catch (err) {
      showToast(err.message || '二维码生成失败');
    }
    var isLocal = /localhost|127\.0\.0\.1|0\.0\.0\.0|^file:/i.test(url);
    if (qrTip) {
      qrTip.textContent = isLocal
        ? '当前是本机地址，手机扫不开。部署后用公网链接再刷新，或把正式网址填在上面。'
        : '这是当前站点地址，微信扫码即可打开。';
    }
  }

  function openQrModal() {
    if (!qrModal) return;
    if (qrInput && !qrInput.value.trim()) qrInput.value = liveUrl();
    refreshQr();
    qrModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    syncModalHold();
  }

  function closeQrModal() {
    if (!qrModal) return;
    qrModal.classList.remove('is-open');
    if (!document.querySelector('.modal.is-open')) document.body.style.overflow = '';
    syncModalHold();
  }

  function bindModalChrome() {
    var closeVideo = document.getElementById('closeVideoModal');
    if (closeVideo) closeVideo.addEventListener('click', closeVideoModal);
    if (videoModal) videoModal.addEventListener('click', function (e) { if (e.target === videoModal) closeVideoModal(); });
    var prevV = document.getElementById('prevVideoBtn');
    var nextV = document.getElementById('nextVideoBtn');
    if (prevV) prevV.addEventListener('click', function () { stepVideo(-1); });
    if (nextV) nextV.addEventListener('click', function () { stepVideo(1); });
    if (videoModal) bindSwipe(videoModal.querySelector('.video-sheet'), function () { stepVideo(1); }, function () { stepVideo(-1); });

    var closeImage = document.getElementById('closeImageModal');
    if (closeImage) closeImage.addEventListener('click', closeImageModal);
    if (imageModal) imageModal.addEventListener('click', function (e) { if (e.target === imageModal) closeImageModal(); });
    var prevI = document.getElementById('prevImageBtn');
    var nextI = document.getElementById('nextImageBtn');
    if (prevI) prevI.addEventListener('click', function () { stepImage(-1); });
    if (nextI) nextI.addEventListener('click', function () { stepImage(1); });
    var zoomBtn = document.getElementById('zoomImageBtn');
    if (zoomBtn && imageStage) {
      zoomBtn.addEventListener('click', function () {
        var zoomed = imageStage.classList.toggle('is-zoomed');
        zoomBtn.textContent = zoomed ? '适应' : '1:1';
      });
    }
    bindSwipe(imageStage, function () { stepImage(1); }, function () { stepImage(-1); });

    var closeQr = document.getElementById('closeQrModal');
    if (closeQr) closeQr.addEventListener('click', closeQrModal);
    if (qrModal) qrModal.addEventListener('click', function (e) { if (e.target === qrModal) closeQrModal(); });
    var regen = document.getElementById('qrRegenBtn');
    if (regen) regen.addEventListener('click', refreshQr);
    if (qrInput) qrInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') refreshQr(); });
    var copyUrl = document.getElementById('copyQrUrlBtn');
    if (copyUrl) copyUrl.addEventListener('click', function () { copyText(activeQrUrl(), '链接'); });
    var download = document.getElementById('downloadQrPngBtn');
    if (download) {
      download.addEventListener('click', function () {
        if (!window.AaronQR) return;
        var url = activeQrUrl();
        var dataUrl = window.AaronQR.exportCardPng(url, D.profile.nameCn + ' · ' + D.profile.nameEn, D.profile.roleLine);
        var a = document.createElement('a');
        a.href = dataUrl;
        a.download = '陈耀隆-作品集二维码名片.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('已下载二维码名片');
      });
    }
  }

  function setupGlobalActions() {
    document.addEventListener('click', function (e) {
      var qr = e.target.closest && e.target.closest('[data-open-qr]');
      if (qr) { openQrModal(); return; }
      var printBtn = e.target.closest && e.target.closest('[data-print]');
      if (printBtn) window.print();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (videoModal && videoModal.classList.contains('is-open')) closeVideoModal();
        if (imageModal && imageModal.classList.contains('is-open')) closeImageModal();
        if (qrModal && qrModal.classList.contains('is-open')) closeQrModal();
      } else if (imageModal && imageModal.classList.contains('is-open')) {
        if (e.key === 'ArrowLeft') stepImage(-1);
        if (e.key === 'ArrowRight') stepImage(1);
      } else if (videoModal && videoModal.classList.contains('is-open')) {
        if (e.key === 'ArrowLeft') stepVideo(-1);
        if (e.key === 'ArrowRight') stepVideo(1);
      }
    });
  }

  function setupScroll() {
    var topbar = document.querySelector('.topbar');
    var ticking = false;
    var sections = [];
    var links = [];
    if (page === 'home') {
      sections = ['videos', 'visual', 'commercial', 'resume']
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);
      links = document.querySelectorAll('.nav-link[data-section]');
    }
    function syncNav() {
      if (!sections.length) return;
      var y = window.scrollY + (topbar ? topbar.offsetHeight : 52) + 36;
      var current = '';
      sections.forEach(function (s) {
        if (s.offsetTop <= y) current = s.id;
      });
      links.forEach(function (lnk) {
        lnk.classList.toggle('is-active', current !== '' && lnk.getAttribute('data-section') === current);
      });
    }
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        if (topbar) topbar.classList.toggle('is-scrolled', window.scrollY > 4);
        syncNav();
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    if (page !== 'home') return;
    if (location.hash === '#aigc') {
      if (history.replaceState) history.replaceState(null, '', '#visual');
      var visual = document.getElementById('visual');
      if (visual) visual.scrollIntoView();
    }
  }

  function sectionCopy(key) {
    return (D.site && D.site.sections && D.site.sections[key]) || null;
  }

  function setText(el, text) {
    if (el && text) el.textContent = text;
  }

  function applyOwnerCopy() {
    var p = D.profile;
    var site = D.site || {};
    var desc = document.querySelector('meta[name="description"]');
    if (page === 'gallery') {
      if (site.galleryTitle) document.title = site.galleryTitle;
      if (desc && site.galleryDescription) desc.setAttribute('content', site.galleryDescription);
    } else {
      if (site.pageTitle) document.title = site.pageTitle;
      if (desc && site.pageDescription) desc.setAttribute('content', site.pageDescription);
    }

    document.querySelectorAll('.brand').forEach(function (el) {
      setText(el, p.nameCn);
    });

    var foot = document.querySelectorAll('.site-footer .footer-inner p');
    if (foot[0] && p.nameCn) {
      foot[0].textContent = '© ' + (site.year || '2026') + ' ' + p.nameCn + (p.nameEn ? ' · ' + p.nameEn : '');
    }
    if (foot[1] && p.roleLine) foot[1].textContent = p.roleLine;

    ['videos', 'visual', 'commercial', 'resume'].forEach(function (key) {
      var s = sectionCopy(key);
      if (!s) return;
      var title = document.getElementById(key + '-title');
      if (!title && key === 'visual') title = document.getElementById('gallery-title');
      setText(title, s.title);
      if (title) {
        var head = title.closest('.sec-head');
        if (head) setText(head.querySelector('.sec-idx'), s.index);
        var intro = document.getElementById(key + '-intro');
        if (intro) setText(intro, s.intro);
      }
      document.querySelectorAll('.nav a[data-section="' + key + '"]').forEach(function (el) {
        setText(el, s.nav);
      });
      document.querySelectorAll('.dock a[data-section="' + key + '"]').forEach(function (el) {
        setText(el, s.dock);
      });
    });

    setText(document.getElementById('qrTitle'), site.qrTitle);
    var lead = document.querySelector('.qr-lead');
    if (lead) setText(lead, page === 'gallery' ? (site.qrGalleryLead || site.qrLead) : site.qrLead);
    setText(document.querySelector('.qr-name'), p.nameCn && p.nameEn ? (p.nameCn + ' · ' + p.nameEn) : p.nameCn);
    setText(document.querySelector('.qr-role'), p.roleLine);
    var contact = document.querySelector('.qr-contact');
    if (contact && (p.wechatName || p.email)) {
      contact.textContent = '微信 ' + (p.wechatName || '') + (p.email ? ' · ' + p.email : '');
    }
  }

  bindModalChrome();
  setupGlobalActions();
  setupReveal();
  applyOwnerCopy();
  if (page === 'gallery') {
    readGalleryHash();
    renderGalleryFilters();
    renderGalleryWall(false);
  } else {
    renderHero();
    renderVideoFilters();
    renderVideoGrid(false);
    renderTeaser();
    setupEcomTabs();
    renderCommercial(false);
    renderResume();
  }
  setupScroll();
})();
