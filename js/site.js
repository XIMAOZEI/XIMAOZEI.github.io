(function () {
  "use strict";

  var VIEWS = ["home", "contents", "amazon", "video", "ops", "about"];
  var TITLES = {
    home: "陈耀隆 · 作品集",
    contents: "目录 · 陈耀隆",
    amazon: "亚马逊视觉 · 陈耀隆",
    video: "短视频与社媒 · 陈耀隆",
    ops: "运营案例 · 陈耀隆",
    about: "关于 · 陈耀隆",
  };

  var nav = document.querySelector("[data-mini-nav]");
  var toast = document.getElementById("amazon-toast");
  var videoDialog = document.getElementById("video-dialog");
  var wechatDialog = document.getElementById("wechat-dialog");
  var player = document.getElementById("player");
  var fallback = document.getElementById("video-fallback");
  var stage = document.getElementById("video-stage");
  var playToken = 0;
  var probed = false;

  function viewFromHash() {
    var raw = (location.hash || "").replace(/^#/, "").replace(/^\//, "");
    return VIEWS.indexOf(raw) === -1 ? "home" : raw;
  }

  function applyView(id) {
    VIEWS.forEach(function (key) {
      var section = document.getElementById(key);
      if (!section) return;
      var on = key === id;
      section.hidden = !on;
      section.classList.toggle("is-active", on);
    });

    if (nav) nav.hidden = id === "home";

    document.querySelectorAll("[data-mini-nav] a[href^='#']").forEach(function (link) {
      var target = (link.getAttribute("href") || "").replace("#", "");
      if (target === id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    document.documentElement.dataset.view = id;
    document.documentElement.removeAttribute("data-boot");
    document.title = TITLES[id] || TITLES.home;

    if (id === "video") probeVideos();
    window.scrollTo(0, 0);
  }

  function safeHttpUrl(value) {
    if (typeof value !== "string") return "";
    var trimmed = value.trim();
    if (!trimmed) return "";
    try {
      var url = new URL(trimmed);
      if (url.protocol === "http:" || url.protocol === "https:") return url.href;
    } catch (err) {
      return "";
    }
    return "";
  }

  function bindAmazonLinks() {
    var table = window.AMAZON_LINKS || {};
    document.querySelectorAll("a[data-slot]").forEach(function (anchor) {
      var slot = anchor.getAttribute("data-slot");
      var href = safeHttpUrl(table[slot]);
      var action = anchor.querySelector(".amz-action");
      if (href) {
        anchor.href = href;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.classList.remove("is-placeholder");
        anchor.classList.add("is-ready");
        anchor.removeAttribute("aria-disabled");
        if (action) {
          action.textContent = "";
          action.appendChild(document.createTextNode("在亚马逊打开"));
          var sr = document.createElement("span");
          sr.className = "sr-only";
          sr.textContent = "（新窗口）";
          action.appendChild(sr);
        }
        return;
      }

      anchor.href = "#amazon";
      anchor.classList.add("is-placeholder");
      anchor.setAttribute("aria-disabled", "true");
      anchor.removeAttribute("target");
      if (action) action.textContent = "待填入链接";
      anchor.addEventListener("click", function (event) {
        event.preventDefault();
        var titleNode = anchor.querySelector(".amz-title");
        var title = titleNode ? titleNode.textContent : "该条目";
        var message =
          title +
          " 的链接尚未填入。请打开 js/amazon-links.js，把 " +
          slot +
          " 换成商品页或店铺页 URL。";
        if (toast) toast.textContent = message;
      });
    });
  }

  function resetPlayer() {
    playToken += 1;
    if (!player) return;
    player.pause();
    player.onerror = null;
    player.onloadeddata = null;
    player.removeAttribute("src");
    player.load();
    player.hidden = false;
    if (fallback) fallback.hidden = true;
  }

  function openVideo(button) {
    if (!videoDialog || !player || !fallback) return;
    var file = button.getAttribute("data-file") || "";
    var title = button.getAttribute("data-title") || "成片";
    var poster = button.getAttribute("data-poster") || "";
    var meta = button.getAttribute("data-meta") || "";
    var vertical = button.getAttribute("data-orientation") === "vertical";
    var token = ++playToken;

    document.getElementById("video-dialog-title").textContent = title;
    document.getElementById("video-dialog-kicker").textContent = meta;
    stage.classList.toggle("is-vertical", vertical);

    var img = fallback.querySelector("img");
    var expect = fallback.querySelector(".expect");
    if (img) {
      img.src = poster;
      img.alt = title + " 海报";
    }
    if (expect) expect.textContent = "assets/videos/" + file;

    player.hidden = false;
    fallback.hidden = true;
    player.poster = poster;

    function showMissing() {
      if (token !== playToken) return;
      playToken += 1;
      player.onerror = null;
      player.onloadeddata = null;
      player.pause();
      player.removeAttribute("src");
      player.load();
      player.hidden = true;
      fallback.hidden = false;
    }

    player.onerror = showMissing;
    player.onloadeddata = function () {
      if (token !== playToken) return;
      var pending = player.play();
      if (pending && typeof pending.catch === "function") pending.catch(function () {});
    };
    player.preload = "metadata";
    player.src = "assets/videos/" + file;
    var started = player.play();
    if (started && typeof started.catch === "function") {
      started.catch(function () {
        if (player.error) showMissing();
      });
    }
    setTimeout(function () {
      if (token !== playToken) return;
      if (player.readyState < 1) showMissing();
    }, 4000);
    videoDialog.showModal();
  }

  function probeVideos() {
    if (probed || location.protocol === "file:") return;
    var cards = Array.prototype.slice.call(document.querySelectorAll(".vcard"));
    if (!cards.length) return;
    probed = true;

    cards.forEach(function (card) {
      var file = card.getAttribute("data-file");
      var state = card.querySelector(".vstate");
      if (!file || !state) return;
      var url = new URL("assets/videos/" + file, location.href).href;

      fetch(url, { method: "HEAD" })
        .then(function (res) {
          if (res.ok) return true;
          if (res.status === 405) {
            return fetch(url, { headers: { Range: "bytes=0-1" } }).then(function (res2) {
              return res2.ok || res2.status === 206;
            });
          }
          return false;
        })
        .then(function (ok) {
          if (ok) {
            state.textContent = "可播放";
            state.dataset.state = "ready";
          } else {
            state.textContent = "待放入";
            state.dataset.state = "missing";
          }
        })
        .catch(function () {
          state.textContent = "点击播放";
          state.dataset.state = "unknown";
        });
    });
  }

  function bindDialogs() {
    document.querySelectorAll("dialog").forEach(function (dialog) {
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
      });
    });

    document.querySelectorAll("[data-open-wechat]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (wechatDialog) wechatDialog.showModal();
      });
    });

    if (videoDialog) {
      videoDialog.addEventListener("close", resetPlayer);
    }

    document.querySelectorAll(".vcard").forEach(function (button) {
      button.addEventListener("click", function () {
        openVideo(button);
      });
    });
  }

  window.addEventListener("hashchange", function () {
    applyView(viewFromHash());
  });

  bindAmazonLinks();
  bindDialogs();
  applyView(viewFromHash());
})();
