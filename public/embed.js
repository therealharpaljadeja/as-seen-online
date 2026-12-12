(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  function detectScriptOrigin() {
    try {
      if (document.currentScript && document.currentScript.src) {
        return new URL(document.currentScript.src).origin;
      }
    } catch {}
    try {
      var scripts = document.getElementsByTagName("script");
      for (var i = scripts.length - 1; i >= 0; i--) {
        var src = scripts[i].getAttribute("src") || "";
        if (src.indexOf("/embed.js") !== -1) {
          return new URL(src, window.location.href).origin;
        }
      }
    } catch {}
    return window.location.origin;
  }

  var scriptOrigin = detectScriptOrigin();

  function fmtNum(n) {
    if (!n || n <= 0) return "0";
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return String(Math.round(n));
  }

  function fmtDur(sec) {
    if (!sec || sec <= 0) return "";
    var t = Math.round(sec);
    var m = Math.floor(t / 60);
    var s = t % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function platformIcon(p) {
    if (p === "tiktok") {
      return '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>';
    }
    if (p === "instagram") {
      return '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>';
  }

  function platformLabel(p) {
    if (p === "tiktok") return "TikTok";
    if (p === "instagram") return "Instagram";
    return "YouTube";
  }

  function getColumnCount(width) {
    if (width >= 960) return 4;
    if (width >= 680) return 3;
    if (width >= 420) return 2;
    return 1;
  }

  function getStyles(isDark, origin) {
    var bg = isDark ? "#0e0f10" : "#FFFFFF";
    var ink = isDark ? "#FFFFFF" : "#0e0f10";
    var muted = isDark ? "#A1A1AA" : "#666666";
    var border = isDark ? "rgba(255,255,255,0.12)" : "#e6e6ec";

    return (
      "@font-face { font-family: 'Intern'; src: url('" + origin + "/fonts/Intern.woff2') format('woff2'); font-weight: 100 900; font-display: swap; }" +
      ":host { all: initial; display: block !important; width: 100%; font-family: 'Intern', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: " + ink + "; -webkit-font-smoothing: antialiased; line-height: 1.4; }" +
      "* { box-sizing: border-box; }" +
      ".aso-wrap { background: " + bg + "; color: " + ink + "; border-radius: 12px; max-width: 1200px; margin: 0 auto; padding: 24px 20px; font-family: 'Intern', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }" +
      ".aso-head { margin-bottom: 24px; }" +
      ".aso-title { margin: 0; font-size: 24px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2; color: " + ink + "; }" +
      ".aso-sub { margin: 6px 0 0; font-size: 14px; color: " + muted + "; }" +
      ".aso-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }" +
      "@media (max-width: 1024px) { .aso-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }" +
      "@media (max-width: 640px) { .aso-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }" +
      ".aso-carousel { display: flex; gap: 16px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 8px; scrollbar-width: none; }" +
      ".aso-carousel::-webkit-scrollbar { display: none; }" +
      ".aso-carousel .aso-card { flex: 0 0 250px; scroll-snap-align: start; }" +
      ".aso-masonry-cols { display: flex; align-items: flex-start; gap: 16px; width: 100%; }" +
      ".aso-masonry-col { flex: 1 1 0%; min-width: 0; display: flex; flex-direction: column; gap: 20px; }" +
      ".aso-card { display: flex; flex-direction: column; width: 100%; margin: 0; }" +
      ".aso-media-wrap { position: relative; width: 100%; }" +
      ".aso-media-btn { position: relative; display: block; width: 100%; aspect-ratio: 3 / 4; border: 0; border-radius: 12px; overflow: hidden; background: #111113; padding: 0; margin: 0; text-align: left; cursor: pointer; color: #fff; font-family: inherit; box-shadow: inset 0 0 0 1px " + (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)") + "; transition: box-shadow 0.2s; }" +
      ".aso-media-wrap:hover .aso-media-btn { box-shadow: inset 0 0 0 1px " + (isDark ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.14)") + "; }" +
      ".aso-thumb { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.3s ease; }" +
      ".aso-media-wrap:hover .aso-thumb { transform: scale(1.03); }" +
      ".aso-scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.12) 42%, transparent 100%); }" +
      ".aso-play { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 40px; height: 40px; border-radius: 999px; background: rgba(255,255,255,0.88); color: #111; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 16px rgba(0,0,0,0.24); backdrop-filter: blur(8px); transition: transform 0.2s, background 0.2s; }" +
      ".aso-media-wrap:hover .aso-play { transform: translate(-50%, -50%) scale(1.08); background: #fff; }" +
      ".aso-dur { position: absolute; top: 10px; left: 10px; border-radius: 6px; padding: 3px 7px; font-size: 11px; font-weight: 500; background: rgba(0,0,0,0.56); color: #fff; backdrop-filter: blur(8px); }" +
      ".aso-social-bar { position: absolute; left: 10px; right: 10px; bottom: 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; pointer-events: none; }" +
      ".aso-creator { display: flex; align-items: center; gap: 8px; min-width: 0; }" +
      ".aso-avatar { width: 24px; height: 24px; border-radius: 999px; object-fit: cover; background: #262626; flex-shrink: 0; box-shadow: 0 0 0 1px rgba(255,255,255,0.4); }" +
      ".aso-avatar-fb { width: 24px; height: 24px; border-radius: 999px; background: rgba(255,255,255,0.2); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 600; flex-shrink: 0; backdrop-filter: blur(6px); }" +
      ".aso-creator-text { min-width: 0; line-height: 1.2; }" +
      ".aso-handle { display: block; font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #FFFFFF; text-shadow: 0 1px 2px rgba(0,0,0,0.4); }" +
      ".aso-stats { display: flex; align-items: center; gap: 8px; margin-top: 2px; font-size: 10px; font-weight: 500; color: rgba(255,255,255,0.84); }" +
      ".aso-orig { pointer-events: auto; display: inline-flex; align-items: center; gap: 4px; border-radius: 8px; padding: 5px 8px; font-size: 11px; font-weight: 500; color: #FFFFFF; background: rgba(0,0,0,0.5); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.22); backdrop-filter: blur(8px); text-decoration: none; flex-shrink: 0; transition: background 0.15s, color 0.15s; }" +
      ".aso-orig:hover { background: #FFFFFF; color: #111111; }" +
      ".aso-cap-btn { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; border: 0; background: transparent; padding: 0 4px; margin: 8px 0 0; width: 100%; text-align: left; font-family: inherit; font-size: 13px; font-weight: 500; line-height: 1.38; color: " + ink + "; cursor: pointer; }" +
      ".aso-foot { margin-top: 20px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: " + muted + "; }" +
      ".aso-foot a { color: inherit; text-decoration: none; }" +
      ".aso-foot a:hover { text-decoration: underline; }" +
      ".aso-empty { border: 1px dashed " + border + "; border-radius: 12px; padding: 48px 20px; text-align: center; color: " + muted + "; font-size: 14px; }"
    );
  }

  function openLightbox(videos, startIndex, origin) {
    var idx = startIndex;
    var host = document.createElement("div");
    host.setAttribute("data-aso-lightbox", "true");
    // Override storefront resets like Shopify Dawn's `div:empty { display: none; }`
    host.style.setProperty("display", "block", "important");
    host.style.setProperty("position", "fixed", "important");
    host.style.setProperty("inset", "0", "important");
    host.style.setProperty("z-index", "2147483647", "important");
    document.body.appendChild(host);
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

    function close() {
      window.removeEventListener("keydown", onKey);
      if (host.parentNode) host.parentNode.removeChild(host);
    }

    function onKey(e) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") {
        idx = (idx + 1) % videos.length;
        renderModal();
      }
      if (e.key === "ArrowLeft") {
        idx = (idx - 1 + videos.length) % videos.length;
        renderModal();
      }
    }

    window.addEventListener("keydown", onKey);

    function renderModal() {
      var v = videos[idx];
      root.innerHTML =
        "<style>" +
        "@font-face { font-family: 'Intern'; src: url('" + origin + "/fonts/Intern.woff2') format('woff2'); font-weight: 100 900; font-display: swap; }" +
        "* { box-sizing: border-box; font-family: 'Intern', -apple-system, BlinkMacSystemFont, sans-serif; }" +
        ".bg { position: fixed; inset: 0; z-index: 2147483647; background: rgba(0,0,0,0.82); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; }" +
        ".box { position: relative; width: 100%; max-width: 900px; max-height: 90vh; background: #111113; color: #fff; border-radius: 12px; overflow: hidden; display: flex; box-shadow: 0 24px 64px rgba(0,0,0,0.5); }" +
        "@media (max-width: 768px) { .box { flex-direction: column; overflow-y: auto; } }" +
        ".player { flex: 1; min-height: 520px; background: #000; display: flex; }" +
        ".player iframe { width: 100%; height: 100%; min-height: 520px; border: 0; }" +
        "@media (max-width: 768px) { .player, .player iframe { min-height: 360px; } }" +
        ".side { width: 320px; border-left: 1px solid rgba(255,255,255,0.1); padding: 20px; display: flex; flex-direction: column; justify-content: space-between; gap: 16px; }" +
        "@media (max-width: 768px) { .side { width: 100%; border-left: 0; border-top: 1px solid rgba(255,255,255,0.1); } }" +
        ".close { position: absolute; top: 12px; right: 12px; z-index: 5; width: 32px; height: 32px; border-radius: 999px; border: 0; background: rgba(0,0,0,0.65); color: #fff; cursor: pointer; font-size: 16px; }" +
        ".creator { display: flex; align-items: center; gap: 10px; }" +
        ".avatar { width: 36px; height: 36px; border-radius: 999px; object-fit: cover; background: #262626; }" +
        ".name { font-size: 14px; font-weight: 600; margin: 0; }" +
        ".handle { font-size: 12px; color: #a1a1aa; margin: 2px 0 0; }" +
        ".cap { font-size: 13px; line-height: 1.55; color: #e4e4e7; max-height: 200px; overflow-y: auto; white-space: pre-line; margin: 14px 0; }" +
        ".stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; background: rgba(255,255,255,0.06); border-radius: 12px; padding: 12px; text-align: center; }" +
        ".stat-l { font-size: 11px; color: #a1a1aa; }" +
        ".stat-v { font-size: 14px; font-weight: 600; margin-top: 2px; }" +
        ".actions { display: flex; gap: 8px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.1); }" +
        ".btn-primary { flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 6px; background: #fff; color: #111; text-decoration: none; border-radius: 10px; padding: 9px 12px; font-size: 12px; font-weight: 600; }" +
        ".btn-nav { width: 34px; height: 34px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.16); background: transparent; color: #fff; cursor: pointer; font-size: 14px; }" +
        "</style>" +
        '<div class="bg">' +
        '<div class="box">' +
        '<button class="close" aria-label="Close">&times;</button>' +
        '<div class="player"><iframe src="' + esc(v.embedUrl) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>' +
        '<div class="side">' +
        "<div>" +
        '<div class="creator">' +
        (v.profilePictureUrl
          ? '<img class="avatar" referrerpolicy="no-referrer" src="' + esc(v.profilePictureUrl) + '" alt="' + esc(v.profileHandle) + '" />'
          : '<div class="avatar"></div>') +
        '<div><p class="name">' + esc(v.profileDisplayName || v.profileHandle) + '</p><p class="handle">@' + esc(v.profileHandle) + " &middot; " + platformLabel(v.platform) + "</p></div>" +
        "</div>" +
        '<div class="cap">' + esc(v.title || v.caption || "") + "</div>" +
        '<div class="stats">' +
        '<div><div class="stat-l">Views</div><div class="stat-v">' + fmtNum(v.viewsCount) + "</div></div>" +
        '<div><div class="stat-l">Likes</div><div class="stat-v">' + fmtNum(v.likesCount) + "</div></div>" +
        '<div><div class="stat-l">Comments</div><div class="stat-v">' + fmtNum(v.commentsCount) + "</div></div>" +
        "</div>" +
        "</div>" +
        '<div class="actions">' +
        '<a class="btn-primary" target="_blank" rel="noopener noreferrer" href="' + esc(v.watchUrl) + '">Open on ' + platformLabel(v.platform) + " &#8599;</a>" +
        (videos.length > 1
          ? '<button class="btn-nav" data-dir="-1" aria-label="Previous">&#8249;</button><button class="btn-nav" data-dir="1" aria-label="Next">&#8250;</button>'
          : "") +
        "</div>" +
        "</div></div></div>";

      var bg = root.querySelector(".bg");
      if (bg) {
        bg.addEventListener("click", function (e) {
          if (e.target === e.currentTarget) close();
        });
      }
      var closeBtn = root.querySelector(".close");
      if (closeBtn) closeBtn.addEventListener("click", close);
      root.querySelectorAll(".btn-nav").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var dir = Number(btn.getAttribute("data-dir"));
          idx = (idx + dir + videos.length) % videos.length;
          renderModal();
        });
      });
    }

    renderModal();
  }

  function renderCardHtml(v, idx, ratioStyle) {
    var dur = fmtDur(v.duration);
    var summary = v.title || v.caption || "";
    return (
      '<article class="aso-card">' +
      '<div class="aso-media-wrap">' +
      '<button type="button" class="aso-media-btn" data-idx="' + idx + '"' + (ratioStyle || "") + ">" +
      (v.thumbnailUrl
        ? '<img class="aso-thumb" referrerpolicy="no-referrer" loading="lazy" src="' + esc(v.thumbnailUrl) + '" alt="' + esc(summary || v.profileHandle) + '" />'
        : "") +
      '<div class="aso-scrim"></div>' +
      '<div class="aso-play"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" style="margin-left:2px;"><polygon points="6 4 20 12 6 20 6 4"/></svg></div>' +
      (dur ? '<span class="aso-dur">' + dur + "</span>" : "") +
      "</button>" +
      '<div class="aso-social-bar">' +
      '<div class="aso-creator">' +
      (v.profilePictureUrl
        ? '<img class="aso-avatar" referrerpolicy="no-referrer" loading="lazy" src="' + esc(v.profilePictureUrl) + '" alt="' + esc(v.profileHandle) + '" />'
        : '<div class="aso-avatar-fb">' + esc(v.profileHandle.slice(0, 2).toUpperCase()) + "</div>") +
      '<div class="aso-creator-text">' +
      '<span class="aso-handle">@' + esc(v.profileHandle) + "</span>" +
      '<div class="aso-stats"><span>' + fmtNum(v.viewsCount) + " views</span><span>&middot;</span><span>" + fmtNum(v.likesCount) + " likes</span></div>" +
      "</div>" +
      "</div>" +
      '<a class="aso-orig" href="' + esc(v.watchUrl) + '" target="_blank" rel="noopener noreferrer" title="Watch original on ' + platformLabel(v.platform) + '">' +
      platformIcon(v.platform) +
      '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>' +
      "</a>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function mountContainer(el) {
    if (el.getAttribute("data-aso-mounted") === "true") return;
    el.setAttribute("data-aso-mounted", "true");

    var slug = el.getAttribute("data-as-seen-online") || el.getAttribute("data-as-seen-online-slug");
    if (!slug) return;

    var origin = el.getAttribute("data-host") || scriptOrigin || window.location.origin;
    var themeOverride = el.getAttribute("data-theme");
    var layoutOverride = el.getAttribute("data-layout");

    // Override storefront resets like Shopify Dawn's `div:empty { display: none; }`
    el.style.setProperty("display", "block", "important");
    el.style.setProperty("width", "100%", "important");

    var root = el.shadowRoot || (el.attachShadow ? el.attachShadow({ mode: "open" }) : el);
    root.innerHTML =
      '<div style="padding:24px;text-align:center;color:#888;font-family:sans-serif;font-size:13px;">Loading video wall...</div>';

    fetch(origin + "/api/public/walls/" + encodeURIComponent(slug))
      .then(function (r) {
        if (!r.ok) throw new Error("Failed to load video wall");
        return r.json();
      })
      .then(function (data) {
        var wall = data.wall;
        var allVideos = data.videos || [];
        var isDark = (themeOverride || wall.theme) === "dark";
        var layout = layoutOverride || wall.layout || "masonry";
        var masonryRatios = ["3 / 4", "9 / 16", "4 / 5", "2 / 3", "3 / 5", "4 / 5"];
        var lastColCount = 0;

        function render(force) {
          var width = el.clientWidth || window.innerWidth || 1024;
          var colCount = getColumnCount(width);
          if (!force && layout === "masonry" && colCount === lastColCount) return;
          lastColCount = colCount;

          var bodyHtml = "";
          if (allVideos.length === 0) {
            bodyHtml = '<div class="aso-empty">No videos available yet.</div>';
          } else if (layout === "masonry") {
            var cols = [];
            for (var c = 0; c < colCount; c++) cols.push([]);
            for (var i = 0; i < allVideos.length; i++) {
              cols[i % colCount].push({ video: allVideos[i], index: i });
            }
            bodyHtml =
              '<div class="aso-masonry-cols">' +
              cols
                .map(function (col) {
                  return (
                    '<div class="aso-masonry-col">' +
                    col
                      .map(function (entry) {
                        var ratioStyle = ' style="aspect-ratio:' + masonryRatios[entry.index % masonryRatios.length] + ';"';
                        return renderCardHtml(entry.video, entry.index, ratioStyle);
                      })
                      .join("") +
                    "</div>"
                  );
                })
                .join("") +
              "</div>";
          } else {
            var cls = layout === "carousel" ? "aso-carousel" : "aso-grid";
            bodyHtml =
              '<div class="' + cls + '">' +
              allVideos
                .map(function (v, idx) {
                  return renderCardHtml(v, idx, "");
                })
                .join("") +
              "</div>";
          }

          root.innerHTML =
            "<style>" + getStyles(isDark, origin) + "</style>" +
            '<div class="aso-wrap">' +
            '<div class="aso-head">' +
            '<h2 class="aso-title">' + esc(wall.heading || "As Seen Online") + "</h2>" +
            (wall.subheading ? '<p class="aso-sub">' + esc(wall.subheading) + "</p>" : "") +
            "</div>" +
            bodyHtml +
            '<div class="aso-foot">' +
            '<span>Cached social reviews &middot; ' + allVideos.length + " videos</span>" +
            '<a href="' + esc(origin) + '" target="_blank" rel="noopener noreferrer">Powered by As Seen Online</a>' +
            "</div>" +
            "</div>";

          root.querySelectorAll(".aso-media-btn, .aso-cap-btn").forEach(function (card) {
            card.addEventListener("click", function () {
              var i = Number(card.getAttribute("data-idx"));
              openLightbox(allVideos, i, origin);
            });
          });
        }

        render(true);

        if (layout === "masonry") {
          if (typeof ResizeObserver !== "undefined") {
            var ro = new ResizeObserver(function () {
              render(false);
            });
            ro.observe(el);
          } else {
            window.addEventListener("resize", function () {
              render(false);
            });
          }
        }
      })
      .catch(function () {
        root.innerHTML =
          '<div style="padding:20px;border:1px solid #eee;border-radius:12px;color:#666;font-family:sans-serif;font-size:13px;">Unable to load video wall.</div>';
      });
  }

  function buildCouponStyles(isDark, origin) {
    var bg = isDark ? "#111113" : "#FFFFFF";
    var hoverBg = isDark ? "rgba(255,255,255,0.03)" : "#FAFAFA";
    var ink = isDark ? "#FFFFFF" : "#111111";
    var muted = isDark ? "#A3A3A3" : "#737373";
    var border = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)";
    var chipBg = isDark ? "rgba(255,255,255,0.1)" : "#F5F5F5";
    var chipInk = isDark ? "#D4D4D4" : "#525252";
    var btnBg = isDark ? "rgba(255,255,255,0.05)" : "#FAFAFA";
    var btnHover = isDark ? "rgba(255,255,255,0.12)" : "#F0F0F0";
    var offerBg = isDark ? "rgba(16,185,129,0.16)" : "#ECFDF5";
    var offerInk = isDark ? "#6EE7B7" : "#047857";

    return (
      "@font-face { font-family: 'Intern'; src: url('" + origin + "/fonts/Intern.woff2') format('woff2'); font-weight: 100 900; font-display: swap; }" +
      ":host { all: initial; display: block; width: 100%; font-family: 'Intern', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: " + ink + "; -webkit-font-smoothing: antialiased; line-height: 1.4; }" +
      "* { box-sizing: border-box; }" +
      ".asoc-box { width: 100%; border-radius: 12px; border: 1px solid " + border + "; background: " + bg + "; color: " + ink + "; overflow: hidden; font-family: inherit; }" +
      ".asoc-trigger { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 11px 14px; border: 0; background: transparent; color: inherit; cursor: pointer; text-align: left; font-family: inherit; outline: none; transition: background 0.15s; }" +
      ".asoc-trigger:focus-visible { box-shadow: inset 0 0 0 2px rgba(0,97,239,0.45); }" +
      ".asoc-trigger:hover { background: " + hoverBg + "; }" +
      ".asoc-empty-row { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 11px 14px; }" +
      ".asoc-empty-label { font-size: 12px; color: " + muted + "; white-space: nowrap; }" +
      ".asoc-left { display: flex; align-items: center; gap: 10px; min-width: 0; }" +
      ".asoc-icon { width: 28px; height: 28px; border-radius: 8px; background: " + chipBg + "; color: " + ink + "; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }" +
      ".asoc-title-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }" +
      ".asoc-title { font-size: 13px; font-weight: 600; letter-spacing: -0.01em; }" +
      ".asoc-count { font-size: 10px; font-weight: 500; padding: 2px 6px; border-radius: 6px; background: " + chipBg + "; color: " + chipInk + "; }" +
      ".asoc-sub { margin: 2px 0 0; font-size: 11px; color: " + muted + "; }" +
      ".asoc-chev { flex-shrink: 0; color: " + muted + "; transition: transform 0.2s; }" +
      ".asoc-box[data-open='true'] .asoc-chev { transform: rotate(180deg); }" +
      ".asoc-list { display: none; border-top: 1px solid " + border + "; }" +
      ".asoc-box[data-open='true'] .asoc-list { display: block; }" +
      ".asoc-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; flex-wrap: wrap; border-top: 1px solid " + border + "; }" +
      ".asoc-row:first-child { border-top: 0; }" +
      ".asoc-creator { display: flex; align-items: center; gap: 10px; min-width: 0; }" +
      ".asoc-av { width: 32px; height: 32px; border-radius: 999px; object-fit: cover; background: #262626; flex-shrink: 0; }" +
      ".asoc-av-fb { width: 32px; height: 32px; border-radius: 999px; background: #111111; color: #FFFFFF; font-size: 11px; font-weight: 600; display: flex; align-items: center; justify-content: center; text-transform: uppercase; flex-shrink: 0; }" +
      ".asoc-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }" +
      ".asoc-handle { font-size: 12px; font-weight: 600; }" +
      ".asoc-plat { display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 500; padding: 2px 6px; border-radius: 6px; background: " + chipBg + "; color: " + chipInk + "; }" +
      ".asoc-offer { font-size: 10px; font-weight: 500; padding: 2px 6px; border-radius: 6px; background: " + offerBg + "; color: " + offerInk + "; }" +
      ".asoc-link { display: inline-flex; align-items: center; gap: 4px; margin-top: 2px; font-size: 11px; color: " + muted + "; text-decoration: none; }" +
      ".asoc-link:hover { color: " + ink + "; }" +
      ".asoc-copy { display: inline-flex; align-items: center; gap: 8px; border-radius: 8px; border: 1px solid " + border + "; background: " + btnBg + "; color: " + ink + "; padding: 6px 12px; font-size: 12px; font-weight: 600; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; cursor: pointer; white-space: nowrap; flex-shrink: 0; transition: background 0.15s; }" +
      ".asoc-copy:hover { background: " + btnHover + "; }" +
      ".asoc-copy[data-copied='true'] { background: " + offerBg + "; color: " + offerInk + "; border-color: transparent; }" +
      ".asoc-empty { padding: 20px 16px; text-align: center; font-size: 12px; color: " + muted + "; }"
    );
  }

  function mountCouponContainer(el) {
    if (el.getAttribute("data-aso-coupons-mounted") === "true") return;
    el.setAttribute("data-aso-coupons-mounted", "true");

    var slug = el.getAttribute("data-as-seen-online-coupons");
    if (!slug) return;

    var origin = el.getAttribute("data-host") || scriptOrigin || window.location.origin;
    var themeOverride = el.getAttribute("data-theme");
    var startOpen = el.getAttribute("data-open") === "true";

    // Override storefront resets like Shopify Dawn's `div:empty { display: none; }`
    el.style.setProperty("display", "block", "important");
    el.style.setProperty("width", "100%", "important");

    var root = el.shadowRoot || (el.attachShadow ? el.attachShadow({ mode: "open" }) : el);

    fetch(origin + "/api/public/walls/" + encodeURIComponent(slug))
      .then(function (r) {
        if (!r.ok) throw new Error("Failed to load coupons");
        return r.json();
      })
      .then(function (data) {
        var wall = data.wall || {};
        var coupons = data.coupons || [];
        var isDark = (themeOverride || wall.theme) === "dark";

        var tagSvg =
          '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>';

        if (coupons.length === 0) {
          root.innerHTML =
            "<style>" + buildCouponStyles(isDark, origin) + "</style>" +
            '<div class="asoc-box">' +
            '<div class="asoc-empty-row">' +
            '<div class="asoc-left">' +
            '<span class="asoc-icon">' + tagSvg + "</span>" +
            '<span class="asoc-title">Creator Coupon Codes</span>' +
            "</div>" +
            '<span class="asoc-empty-label">No codes yet</span>' +
            "</div>" +
            "</div>";
          return;
        }

        var listHtml = coupons
          .map(function (c) {
            return (
              '<div class="asoc-row">' +
              '<div class="asoc-creator">' +
              (c.profilePictureUrl
                ? '<img class="asoc-av" referrerpolicy="no-referrer" loading="lazy" src="' + esc(c.profilePictureUrl) + '" alt="' + esc(c.profileHandle) + '" />'
                : '<div class="asoc-av-fb">' + esc((c.profileHandle || "CR").slice(0, 2)) + "</div>") +
              "<div>" +
              '<div class="asoc-meta">' +
              '<span class="asoc-handle">@' + esc(c.profileHandle) + "</span>" +
              '<span class="asoc-plat">' + platformIcon(c.platform) + " " + platformLabel(c.platform) + "</span>" +
              (c.discountText ? '<span class="asoc-offer">' + esc(c.discountText) + "</span>" : "") +
              "</div>" +
              (c.watchUrl
                ? '<a class="asoc-link" href="' + esc(c.watchUrl) + '" target="_blank" rel="noopener noreferrer">Watch creator video</a>'
                : "") +
              "</div>" +
              "</div>" +
              '<button type="button" class="asoc-copy" data-code="' + esc(c.code) + '">' +
              "<span>" + esc(c.code) + "</span>" +
              '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
              "</button>" +
              "</div>"
            );
          })
          .join("");

        root.innerHTML =
          "<style>" + buildCouponStyles(isDark, origin) + "</style>" +
          '<div class="asoc-box" data-open="' + (startOpen ? "true" : "false") + '">' +
          '<button type="button" class="asoc-trigger" aria-expanded="' + (startOpen ? "true" : "false") + '">' +
          '<div class="asoc-left">' +
          '<span class="asoc-icon">' + tagSvg + "</span>" +
          '<div class="asoc-title-row">' +
          '<span class="asoc-title">Creator Coupon Codes</span>' +
          '<span class="asoc-count">' + coupons.length + "</span>" +
          "</div>" +
          "</div>" +
          '<svg class="asoc-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>' +
          "</button>" +
          '<div class="asoc-list">' + listHtml + "</div>" +
          "</div>";

        var box = root.querySelector(".asoc-box");
        var trigger = root.querySelector(".asoc-trigger");
        if (box && trigger) {
          trigger.addEventListener("click", function () {
            var next = box.getAttribute("data-open") !== "true";
            box.setAttribute("data-open", next ? "true" : "false");
            trigger.setAttribute("aria-expanded", next ? "true" : "false");
          });
        }

        root.querySelectorAll(".asoc-copy").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var code = btn.getAttribute("data-code") || "";
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(code).catch(function () {});
            }
            btn.setAttribute("data-copied", "true");
            var label = btn.querySelector("span");
            if (label) label.textContent = "Copied!";
            setTimeout(function () {
              btn.removeAttribute("data-copied");
              if (label) label.textContent = code;
            }, 1800);
          });
        });
      })
      .catch(function () {});
  }

  function init() {
    var nodes = document.querySelectorAll("[data-as-seen-online], [data-as-seen-online-slug]");
    for (var i = 0; i < nodes.length; i++) {
      mountContainer(nodes[i]);
    }
    var couponNodes = document.querySelectorAll("[data-as-seen-online-coupons]");
    for (var j = 0; j < couponNodes.length; j++) {
      mountCouponContainer(couponNodes[j]);
    }
  }

  window.AsSeenOnline = window.AsSeenOnline || {};
  window.AsSeenOnline.mount = init;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  document.addEventListener("shopify:section:load", init);

  if (typeof MutationObserver !== "undefined" && document.body) {
    var mo = new MutationObserver(function () {
      init();
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }
})();
