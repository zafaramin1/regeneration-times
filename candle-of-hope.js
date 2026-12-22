/*
 * Candle of Hope for The Regeneration Times.
 *
 * One Candle tile at the top right beside the masthead, captioned "Light a
 * Candle of Hope" (owner, 2026-12-22: one candle only, the real candle, up
 * at the top, and live). See candle-of-hope.css for sizes per screen width.
 * The live flame is the photo's own flame (assets/candle-of-hope-flame.webp)
 * over the photo's candle body (assets/candle-of-hope-body.webp), animated
 * with CSS only; reduced motion shows the still photo. The picture is the real CandleMe
 * lit Candle: assets/candle-of-hope.webp is a reduced crop of
 * iddas-platform frontend/public/candle-still.webp (the still shown while a
 * Candle opens), on its own black backdrop. No drawn candle and no WebGL.
 *
 * One keep/share implementation serves the tile, the story
 * "Share with a Candle of Hope" action and the note a receiver sees.
 * Keeping uses this browser only. Shared links carry only the public journal
 * address, an optional public story ID and candle=hope. A sender's note goes
 * only into the sender's own message (WhatsApp, text, email or share sheet),
 * never into the link.
 */
(function () {
  "use strict";

  var STORE_KEY = "rt-candle-of-hope";
  var CANDLE_SRC = "assets/candle-of-hope.webp?v=20261222-candle5";
  var BODY_SRC = "assets/candle-of-hope-body.webp?v=20261222-candle5";
  var FLAME_SRC = "assets/candle-of-hope-flame.webp?v=20261222-candle5";

  /* ---------- Keep (this browser only) ---------- */
  function readKept() {
    try { var v = JSON.parse(localStorage.getItem(STORE_KEY) || "null"); return !!(v && v.v === 1 && v.kept === true); } catch (e) { return false; }
  }
  function writeKept(kept) {
    try {
      if (kept) localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, kept: true, kept_on: new Date().toISOString().slice(0, 10) }));
      else localStorage.removeItem(STORE_KEY);
      return true;
    } catch (e) { return false; }
  }
  var params = new URLSearchParams(window.location.search);
  var state = { kept: readKept(), receivedArticle: params.get("candle") === "hope" ? (params.get("article") || "") : null };

  function syncKeepButtons() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-coh-keep]"), function (b) {
      var pressed = state.kept ? "true" : "false";
      var text = state.kept ? "Kept on this browser" : (b.getAttribute("data-coh-keep") === "received" ? "Keep this candle" : "Keep my candle");
      if (b.getAttribute("aria-pressed") !== pressed) b.setAttribute("aria-pressed", pressed);
      if (b.textContent !== text) b.textContent = text;
    });
  }
  function toggleKeep(statusEl) {
    var next = !state.kept;
    if (!writeKept(next)) { say(statusEl, "This browser is not allowing storage, so the candle cannot be kept here. It stays lit while this page is open."); return; }
    state.kept = next;
    syncKeepButtons();
    say(statusEl, next ? "Kept. Your candle stays on this browser when you come back. No sign-in or notifications." : "Removed from this browser.");
  }
  function say(el, text) { if (el) { el.textContent = ""; window.setTimeout(function () { el.textContent = text; }, 30); } }

  /* ---------- Share ---------- */
  function shareUrl(articleId) {
    var u = new URL(window.location.origin + window.location.pathname);
    if (articleId) u.searchParams.set("article", articleId);
    u.searchParams.set("candle", "hope");
    return u.toString();
  }
  function shareText(ctx, note) {
    var lines = [];
    if (note) lines.push(note);
    lines.push(ctx.title ? "A Candle of Hope from The Regeneration Times, with this story: " + ctx.title : "A Candle of Hope from The Regeneration Times.");
    return lines.join("\n\n");
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove(); if (ok) resolve(); else reject(new Error("copy"));
    });
  }
  // Each way to send builds its own message: the sender's note, one line, the link.
  function shareHref(method, ctx, note) {
    var url = shareUrl(ctx.articleId), body = shareText(ctx, note) + "\n" + url;
    if (method === "whatsapp") return "https://wa.me/?text=" + encodeURIComponent(body);
    if (method === "sms") return "sms:?&body=" + encodeURIComponent(body);
    if (method === "email") return "mailto:?subject=" + encodeURIComponent("A Candle of Hope") + "&body=" + encodeURIComponent(body);
    return url;
  }
  function share(method, ctx, note, statusEl) {
    var url = shareUrl(ctx.articleId);
    note = (note || "").trim();
    if (method === "copy") {
      copyText(url).then(function () { say(statusEl, "Link copied. It includes only the link" + (note ? ", not your note." : ".")); }, function () { say(statusEl, "Copy was blocked. Press and hold the link above to copy it."); });
    } else if (method === "native" && navigator.share) {
      navigator.share({ title: "A Candle of Hope", text: shareText(ctx, note), url: url }).then(function () { say(statusEl, "Shared."); }, function (e) {
        if (e && e.name === "AbortError") say(statusEl, "Sharing was canceled. You can also use WhatsApp, Text, Email or Copy link below.");
        else say(statusEl, "This browser could not open its share sheet. Use WhatsApp, Text, Email or Copy link below.");
      });
    }
  }

  /* ---------- Panel (tile and story use the same builder) ---------- */
  var panelCount = 0;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function buildPanel(ctx) {
    var id = "coh-panel-" + (++panelCount);
    var panel = el("div", "coh-panel coh-panel--" + ctx.kind);
    panel.id = id; panel.setAttribute("role", "group"); panel.setAttribute("aria-labelledby", id + "-title");
    var title = el("p", "coh-title", ctx.kind === "story" ? "Share with a Candle of Hope" : "Candle of Hope"); title.id = id + "-title";
    panel.appendChild(title);
    var lede = ctx.kind === "story"
      ? "Send this story with a lit candle. The person you send it to sees the candle first, then this story and its evidence level."
      : (ctx.received ? "Someone shared a Candle of Hope with you. Keep it on this browser, read the latest research and share it onward. No sign-in, profile or notifications." : "Light it for someone you are thinking of and send it to them. Keep it on this browser too. No sign-in, profile or notifications.");
    panel.appendChild(el("p", "coh-lede", lede));
    var status = el("p", "coh-status"); status.setAttribute("role", "status");
    if (ctx.kind !== "story") {
      var keep = el("button", "coh-link coh-keep"); keep.type = "button"; keep.setAttribute("data-coh-keep", "tile");
      keep.addEventListener("click", function () { toggleKeep(status); });
      panel.appendChild(keep);
    }
    var noteId = id + "-note";
    var label = el("label", "coh-label", "Add a short private note (optional)"); label.htmlFor = noteId;
    var note = el("textarea", "coh-note"); note.id = noteId; note.rows = 2; note.maxLength = 280; note.setAttribute("autocomplete", "off");
    panel.appendChild(label); panel.appendChild(note);

    // Send: the phone's own share sheet when it has one, and always the direct ways.
    panel.appendChild(el("p", "coh-label", "Send it"));
    if (navigator.share) {
      var native = el("button", "coh-send coh-send--primary", "Share\u2026"); native.type = "button"; native.setAttribute("data-coh-share", "native");
      native.addEventListener("click", function () { share("native", ctx, note.value, status); });
      panel.appendChild(native);
    }
    var sheet = el("div", "coh-sheet");
    [["whatsapp", "WhatsApp"], ["sms", "Text message"], ["email", "Email"]].forEach(function (a) {
      var link = el("a", "coh-send", a[1]); link.setAttribute("data-coh-share", a[0]);
      if (a[0] === "whatsapp") { link.target = "_blank"; link.rel = "noopener"; }
      function refresh() { link.href = shareHref(a[0], ctx, note.value.trim()); }
      refresh();
      link.addEventListener("focus", refresh); link.addEventListener("pointerdown", refresh);
      link.addEventListener("click", function () { refresh(); say(status, "Opening " + a[1] + ". Your note, if any, goes only in that message."); });
      sheet.appendChild(link);
    });
    var copy = el("button", "coh-send", "Copy link"); copy.type = "button"; copy.setAttribute("data-coh-share", "copy");
    copy.addEventListener("click", function () { share("copy", ctx, note.value, status); });
    sheet.appendChild(copy);
    panel.appendChild(sheet);
    var linkText = el("input", "coh-linktext"); linkText.type = "text"; linkText.readOnly = true; linkText.value = shareUrl(ctx.articleId);
    linkText.setAttribute("aria-label", "Link to share"); linkText.addEventListener("focus", function () { linkText.select(); });
    panel.appendChild(linkText);
    panel.appendChild(el("p", "coh-help", "Your note goes only into the message you send. It is never added to the link."));
    if (ctx.kind !== "story") {
      var up = el("p", "coh-updates");
      up.appendChild(el("span", "coh-updates-label", "Research updates: "));
      [["#latest", "Latest research"], ["#my-emails", "My emails"], ["#reader-stories", "Reader stories"]].forEach(function (l, i) {
        if (i) up.appendChild(document.createTextNode(" \u00b7 "));
        var a = el("a", "", l[1]); a.href = l[0]; a.addEventListener("click", function () { if (ctx.close) ctx.close(false); }); up.appendChild(a);
      });
      panel.appendChild(up);
    }
    panel.appendChild(status);
    window.setTimeout(syncKeepButtons, 0);
    return panel;
  }

  /* ---------- The one Candle tile (top right, with its caption and live flame) ---------- */
  function initTile() {
    var dock = el("div", "coh-dock");
    var btn = el("button", "coh-tile"); btn.type = "button"; btn.id = "candle-of-hope";
    btn.setAttribute("aria-expanded", "false"); btn.title = "Light a Candle of Hope";
    btn.setAttribute("aria-label", "Light a Candle of Hope. Keep or share it");
    // The still photo (shown with reduced motion) and the live candle: the same photo's body
    // with its own flame laid over it, flickering and swaying from the wick.
    var stage = el("span", "coh-stage");
    var still = el("img", "coh-still"); still.src = CANDLE_SRC; still.alt = ""; still.decoding = "async";
    var live = el("span", "coh-live");
    var body = el("img", "coh-body"); body.src = BODY_SRC; body.alt = ""; body.decoding = "async";
    var sway = el("span", "coh-sway-wrap");
    var flame = el("img", "coh-flame"); flame.src = FLAME_SRC; flame.alt = ""; flame.decoding = "async";
    sway.appendChild(flame); live.appendChild(body); live.appendChild(sway);
    stage.appendChild(still); stage.appendChild(live); stage.setAttribute("aria-hidden", "true");
    btn.appendChild(stage);
    btn.appendChild(el("span", "coh-tile-glow"));
    var caption = el("p", "coh-caption"); caption.textContent = "Light a Candle of Hope"; caption.setAttribute("aria-hidden", "true");
    caption.addEventListener("click", function () { btn.click(); });
    dock.appendChild(btn); dock.appendChild(caption);
    document.body.appendChild(dock);
    var panel = null;
    var ctx = { kind: "tile", received: state.receivedArticle === "", close: close };
    function open() {
      if (!panel) { panel = buildPanel(ctx); document.body.appendChild(panel); }
      panel.hidden = false; btn.setAttribute("aria-expanded", "true"); btn.setAttribute("aria-controls", panel.id);
    }
    function close(focus) {
      if (!panel || panel.hidden) return;
      panel.hidden = true; btn.setAttribute("aria-expanded", "false");
      if (focus) btn.focus();
    }
    btn.addEventListener("click", function () { if (panel && !panel.hidden) close(false); else open(); });
    btn.addEventListener("keydown", function (ev) { if (ev.key === "Escape") close(true); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && panel && !panel.hidden && panel.contains(ev.target)) { ev.stopPropagation(); close(true); } });
    document.addEventListener("pointerdown", function (ev) { if (panel && !panel.hidden && !panel.contains(ev.target) && !dock.contains(ev.target)) close(false); });
    if (ctx.received) open();
  }

  /* ---------- Story sharing and the received note ---------- */
  function escapeHtml(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function storyShareHtml(article) {
    if (!article || !article.id) return "";
    return '<p class="coh-story-share"><button type="button" class="coh-story-share-button" data-coh-story="' + escapeHtml(article.id) + '" aria-expanded="false">Share with a Candle of Hope</button></p>';
  }
  // The receiver sees the one Candle tile on the right; this note sits above the story.
  function receivedHtml(article) {
    if (!article || state.receivedArticle !== article.id) return "";
    return '<div class="coh-received">' +
      '<div class="coh-received-text"><p class="coh-received-title">A Candle of Hope was shared with you</p>' +
      '<p class="coh-received-evidence"><span>Evidence level:</span> ' + escapeHtml(article.evidence_level || "Not stated") + '</p>' +
      '<p class="coh-received-actions"><button type="button" class="coh-link" data-coh-keep="received" aria-pressed="false">Keep this candle</button></p>' +
      '<p class="coh-status" role="status"></p></div></div>';
  }
  function initContent() {
    var content = document.getElementById("content");
    if (!content) return;
    content.addEventListener("click", function (ev) {
      var keep = ev.target.closest("[data-coh-keep]");
      if (keep && content.contains(keep)) { var box = keep.closest(".coh-received"); toggleKeep(box && box.querySelector(".coh-status")); return; }
      var btn = ev.target.closest("[data-coh-story]");
      if (!btn) return;
      var holder = btn.parentNode, existing = holder.nextElementSibling;
      if (existing && existing.classList.contains("coh-panel")) {
        var show = existing.hidden; existing.hidden = !show; btn.setAttribute("aria-expanded", show ? "true" : "false"); return;
      }
      var entry = btn.closest(".entry"), head = entry && entry.querySelector(".head-text");
      var panel = buildPanel({ kind: "story", articleId: btn.getAttribute("data-coh-story"), title: head ? head.textContent : "" });
      holder.parentNode.insertBefore(panel, holder.nextSibling);
      btn.setAttribute("aria-expanded", "true"); btn.setAttribute("aria-controls", panel.id);
      var first = panel.querySelector("textarea"); if (first) first.focus({ preventScroll: true });
    });
    content.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape") return;
      var panel = ev.target.closest && ev.target.closest(".coh-panel--story");
      if (!panel) return;
      ev.stopPropagation(); panel.hidden = true;
      var btn = panel.previousElementSibling && panel.previousElementSibling.querySelector("[data-coh-story]");
      if (btn) { btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    });
    if ("MutationObserver" in window) new MutationObserver(function () { syncKeepButtons(); }).observe(content, { childList: true, subtree: true });
  }

  window.RTCandle = { storyShareHtml: storyShareHtml, receivedHtml: receivedHtml, shareUrl: shareUrl };

  function init() { initTile(); initContent(); syncKeepButtons(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
