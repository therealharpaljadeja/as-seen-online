(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  var currentScript = document.currentScript;
  var scriptOrigin = "";
  try {
    if (currentScript && currentScript.src) {
      scriptOrigin = new URL(currentScript.src).origin;
    }
  } catch {
    scriptOrigin = window.location.origin;
  }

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
      return '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>';
    }
    if (p === "instagram") {
      return '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>';
  }

  function platformLabel(p) {
    if (p === "tiktok") return "TikTok";
    if (p === "instagram") return "Instagram";
    return "YouTube";
  }

  function getStyles(isDark, origin) {
    var bg = isDark ? "#0B0B0C" : "#FFFFFF";
    var ink = isDark ? "#FFFFFF" : "#111111";
    var muted = isDark ? "#A1A1AA" : "#666666";
    var border = isDark ? "rgba(255,255,255,0.12)" : "#EAEAEA";
    var pillBg = isDark ? "rgba(255,255,255,0.08)" : "#F4F4F5";

    return (
      "@font-face { font-family: 'Intern'; src: url('" + origin + "/fonts/Intern.woff2') format('woff2'); font-weight: 100 900; font-display: swap; }" +
      ":host { display: block; font-family: 'Intern', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: " + ink + "; -webkit-font-smoothing: antialiased; }" +
      "* { box-sizing: border-box; }" +
      ".aso-wrap { background: " + bg + "; color: " + ink + "; border-radius: 16px; padding: 24px 0; }" +
      ".aso-head { margin-bottom: 24px; }" +
      ".aso-title { margin: 0; font-size: 24px; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2; }" +
      ".aso-sub { margin: 6px 0 0; font-size: 14px; color: " + muted + "; }" +
      ".aso-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }" +
      "@media (max-width: 1024px) { .aso-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }" +
      "@media (max-width: 640px) { .aso-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }" +
      ".aso-carousel { display: flex; gap: 16px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 8px; scrollbar-width: none; }" +
      ".aso-carousel::-webkit-scrollbar { display: none; }" +
      ".aso-carousel .aso-card { flex: 0 0 250px; scroll-snap-align: start; }" +
      ".aso-masonry { column-count: 4; column-gap: 16px; }" +
      "@media (max-width: 1024px) { .aso-masonry { column-count: 3; } }" +
      "@media (max-width: 640px) { .aso-masonry { column-count: 2; } }" +
      ".aso-masonry .aso-card { break-inside: avoid; margin-bottom: 20px; }" +
      ".aso-card { display: flex; flex-direction: column; width: 100%; }" +
      ".aso-media-wrap { position: relative; width: 100%; }" +
      ".aso-media-btn { position: relative; display: block; width: 100%; aspect-ratio: 3 / 4; border: 0; border-radius: 16px; overflow: hidden; background: #111113; padding: 0; text-align: left; cursor: pointer; color: #fff; font-family: inherit; box-shadow: inset 0 0 0 1px " + (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)") + "; transition: box-shadow 0.2s; }" +
      ".aso-media-wrap:hover .aso-media-btn { box-shadow: inset 0 0 0 1px " + (isDark ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.14)") + "; }" +
      ".aso-thumb { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.3s ease; }" +
      ".aso-media-wrap:hover .aso-thumb { transform: scale(1.03); }" +
      ".aso-veil { position: absolute; inset: 0; background: rgba(0,0,0,0.25); opacity: 0; transition: opacity 0.2s ease; }" +
      ".aso-media-wrap:hover .aso-veil { opacity: 1; }" +
      ".aso-play { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 40px; height: 40px; border-radius: 999px; background: rgba(255,255,255,0.88); color: #111; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 16px rgba(0,0,0,0.24); backdrop-filter: blur(8px); transition: transform 0.2s, background 0.2s; }" +
      ".aso-media-wrap:hover .aso-play { transform: translate(-50%, -50%) scale(1.08); background: #fff; }" +
      ".aso-dur { position: absolute; top: 10px; left: 10px; border-radius: 999px; padding: 3px 8px; font-size: 11px; font-weight: 500; background: rgba(0,0,0,0.6); color: #fff; backdrop-filter: blur(8px); }" +
      ".aso-hover-orig { position: absolute; top: 10px; right: 10px; display: inline-flex; align-items: center; gap: 4px; border-radius: 999px; padding: 4px 10px; font-size: 11px; font-weight: 600; background: rgba(255,255,255,0.95); color: #111111; text-decoration: none; box-shadow: 0 2px 10px rgba(0,0,0,0.16); backdrop-filter: blur(8px); opacity: 0; transition: opacity 0.2s ease, background 0.15s; }" +
      ".aso-media-wrap:hover .aso-hover-orig { opacity: 1; }" +
      ".aso-hover-orig:hover { background: #ffffff; }" +
      ".aso-hover-stats { position: absolute; bottom: 10px; left: 10px; display: inline-flex; align-items: center; gap: 8px; border-radius: 999px; padding: 4px 10px; font-size: 11px; font-weight: 500; background: rgba(0,0,0,0.62); color: #fff; backdrop-filter: blur(8px); opacity: 0; pointer-events: none; transition: opacity 0.2s ease; }" +
      ".aso-media-wrap:hover .aso-hover-stats { opacity: 1; }" +
      ".aso-pin-meta { margin-top: 8px; padding: 0 4px; }" +
      ".aso-cap-btn { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; border: 0; background: transparent; padding: 0; margin: 0; width: 100%; text-align: left; font-family: inherit; font-size: 13px; font-weight: 500; line-height: 1.38; color: " + ink + "; cursor: pointer; }" +
      ".aso-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 6px; }" +
      ".aso-creator { display: flex; align-items: center; gap: 6px; min-width: 0; }" +
      ".aso-avatar { width: 20px; height: 20px; border-radius: 999px; object-fit: cover; background: #E5E5E5; flex-shrink: 0; }" +
      ".aso-avatar-fb { width: 20px; height: 20px; border-radius: 999px; background: " + pillBg + "; display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 600; flex-shrink: 0; }" +
      ".aso-handle { font-size: 12px; font-weight: 400; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: " + muted + "; }" +
      ".aso-orig { display: inline-flex; align-items: center; gap: 4px; border-radius: 999px; padding: 3px 6px; font-size: 11px; font-weight: 500; color: " + muted + "; text-decoration: none; flex-shrink: 0; transition: background 0.15s, color 0.15s; }" +
      ".aso-orig:hover { background: " + pillBg + "; color: " + ink + "; }" +
      ".aso-foot { margin-top: 16px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: " + muted + "; }" +
      ".aso-foot a { color: inherit; text-decoration: none; }" +
      ".aso-foot a:hover { text-decoration: underline; }" +
      ".aso-empty { border: 1px dashed " + border + "; border-radius: 14px; padding: 48px 20px; text-align: center; color: " + muted + "; font-size: 14px; }"
    );
  }

  function openLightbox(videos, startIndex, origin) {
    var idx = startIndex;
    var host = document.createElement("div");
    host.setAttribute("data-aso-lightbox", "true");
    document.body.appendChild(host);
    var shadow = host.attachShadow({ mode: "open" });

    function close() {
      window.removeEventListener("keydown", onKey);
      host.remove();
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
      shadow.innerHTML =
        "<style>" +
        "@font-face { font-family: 'Intern'; src: url('" + origin + "/fonts/Intern.woff2') format('woff2'); font-weight: 100 900; font-display: swap; }" +
        "* { box-sizing: border-box; font-family: 'Intern', -apple-system, BlinkMacSystemFont, sans-serif; }" +
        ".bg { position: fixed; inset: 0; z-index: 2147483647; background: rgba(0,0,0,0.82); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; }" +
        ".box { position: relative; width: 100%; max-width: 900px; max-height: 90vh; background: #111113; color: #fff; border-radius: 18px; overflow: hidden; display: flex; box-shadow: 0 24px 64px rgba(0,0,0,0.5); }" +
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
        '<div><p class="name">' + esc(v.profileDisplayName || v.profileHandle) + '</p><p class="handle">@' + esc(v.profileHandle) + " · " + platformLabel(v.platform) + "</p></div>" +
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

      shadow.querySelector(".bg").addEventListener("click", function (e) {
        if (e.target === e.currentTarget) close();
      });
      shadow.querySelector(".close").addEventListener("click", close);
      shadow.querySelectorAll(".btn-nav").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var dir = Number(btn.getAttribute("data-dir"));
          idx = (idx + dir + videos.length) % videos.length;
          renderModal();
        });
      });
    }

    renderModal();
  }

  function mountContainer(el) {
    if (el.getAttribute("data-aso-mounted") === "true") return;
    el.setAttribute("data-aso-mounted", "true");

    var slug = el.getAttribute("data-as-seen-online");
    if (!slug) return;

    var origin = el.getAttribute("data-host") || scriptOrigin || window.location.origin;
    var themeOverride = el.getAttribute("data-theme");
    var layoutOverride = el.getAttribute("data-layout");

    var shadow = el.shadowRoot || el.attachShadow({ mode: "open" });
    shadow.innerHTML =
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

        function render() {
          var containerClass =
            layout === "carousel"
              ? "aso-carousel"
              : layout === "masonry"
                ? "aso-masonry"
                : "aso-grid";

          var cardsHtml = allVideos
            .map(function (v, i) {
              var dur = fmtDur(v.duration);
              var summary = v.title || v.caption || "";
              var ratioStyle =
                layout === "masonry"
                  ? ' style="aspect-ratio:' + masonryRatios[i % masonryRatios.length] + ';"'
                  : "";
              return (
                '<article class="aso-card">' +
                '<div class="aso-media-wrap">' +
                '<button type="button" class="aso-media-btn" data-idx="' + i + '"' + ratioStyle + ">" +
                (v.thumbnailUrl
                  ? '<img class="aso-thumb" referrerpolicy="no-referrer" loading="lazy" src="' + esc(v.thumbnailUrl) + '" alt="' + esc(summary || v.profileHandle) + '" />'
                  : "") +
                '<div class="aso-veil"></div>' +
                '<div class="aso-play"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" style="margin-left:2px;"><polygon points="6 4 20 12 6 20 6 4"/></svg></div>' +
                (dur ? '<span class="aso-dur">' + dur + "</span>" : "") +
                '<div class="aso-hover-stats"><span>' + fmtNum(v.viewsCount) + " views</span><span>&middot;</span><span>" + fmtNum(v.likesCount) + " likes</span></div>" +
                "</button>" +
                '<a class="aso-hover-orig" href="' + esc(v.watchUrl) + '" target="_blank" rel="noopener noreferrer" title="Open original on ' + platformLabel(v.platform) + '">' +
                platformIcon(v.platform) +
                "<span>" + platformLabel(v.platform) + "</span>" +
                '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>' +
                "</a>" +
                "</div>" +
                '<div class="aso-pin-meta">' +
                (summary ? '<button type="button" class="aso-cap-btn" data-idx="' + i + '">' + esc(summary) + "</button>" : "") +
                '<div class="aso-card-foot">' +
                '<div class="aso-creator">' +
                (v.profilePictureUrl
                  ? '<img class="aso-avatar" referrerpolicy="no-referrer" loading="lazy" src="' + esc(v.profilePictureUrl) + '" alt="' + esc(v.profileHandle) + '" />'
                  : '<div class="aso-avatar-fb">' + esc(v.profileHandle.slice(0, 2).toUpperCase()) + "</div>") +
                '<span class="aso-handle">@' + esc(v.profileHandle) + "</span>" +
                "</div>" +
                '<a class="aso-orig" href="' + esc(v.watchUrl) + '" target="_blank" rel="noopener noreferrer" title="Watch original on ' + platformLabel(v.platform) + '">' +
                platformIcon(v.platform) +
                '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>' +
                "</a>" +
                "</div>" +
                "</div>" +
                "</article>"
              );
            })
            .join("");

          shadow.innerHTML =
            "<style>" + getStyles(isDark, origin) + "</style>" +
            '<div class="aso-wrap">' +
            '<div class="aso-head">' +
            '<h2 class="aso-title">' + esc(wall.heading || "As Seen Online") + "</h2>" +
            (wall.subheading ? '<p class="aso-sub">' + esc(wall.subheading) + "</p>" : "") +
            "</div>" +
            (allVideos.length === 0
              ? '<div class="aso-empty">No videos available yet.</div>'
              : '<div class="' + containerClass + '">' + cardsHtml + "</div>") +
            '<div class="aso-foot">' +
            '<span>Cached social reviews · ' + allVideos.length + " videos</span>" +
            '<a href="' + esc(origin) + '" target="_blank" rel="noopener noreferrer">Powered by As Seen Online</a>' +
            "</div>" +
            "</div>";

          shadow.querySelectorAll(".aso-media-btn, .aso-cap-btn").forEach(function (card) {
            card.addEventListener("click", function () {
              var i = Number(card.getAttribute("data-idx"));
              openLightbox(allVideos, i, origin);
            });
          });
        }

        render();
      })
      .catch(function () {
        shadow.innerHTML =
          '<div style="padding:20px;border:1px solid #eee;border-radius:12px;color:#666;font-family:sans-serif;font-size:13px;">Unable to load video wall.</div>';
      });
  }

  function init() {
    document.querySelectorAll("[data-as-seen-online]").forEach(mountContainer);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
