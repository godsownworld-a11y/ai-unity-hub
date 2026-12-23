/* AI Unity Hub — shared premium layer for all pages.
   Theme + language persistence, header controls, smooth page transitions,
   deep-link tool activation, AI backend warm-up, streaming + cache helpers. */
(function () {
  "use strict";
  var root = document.documentElement;
  var THEME_KEY = "aih-theme", LANG_KEY = "aih-lang";
  var BACKEND = "https://ai-unity-hub-backend.onrender.com";

  /* Apply saved theme/language before first paint (script is loaded in <head>). */
  try {
    root.setAttribute("data-theme", localStorage.getItem(THEME_KEY) || root.getAttribute("data-theme") || "dark");
    var savedLang = localStorage.getItem(LANG_KEY);
    if (savedLang) { root.setAttribute("data-lang", savedLang); root.lang = savedLang === "ml" ? "ml" : "en"; }
  } catch (e) { if (!root.getAttribute("data-theme")) root.setAttribute("data-theme", "dark"); }

  var isHome = /(^|\/)(index\.html)?$/.test(location.pathname);

  /* Warm the Render backend early so the first AI request does not pay the
     free-tier cold start. Throttled to once every 10 minutes per browser. */
  function warmBackend() {
    try {
      var last = Number(localStorage.getItem("aih-warm") || 0);
      if (Date.now() - last < 10 * 60 * 1000) return;
      localStorage.setItem("aih-warm", String(Date.now()));
    } catch (e) {}
    try { fetch(BACKEND + "/health", { mode: "no-cors", cache: "no-store" }).catch(function () {}); } catch (e) {}
  }

  /* ---------- translations for shared chrome (nav / headings) ---------- */
  var I18N = {
    "Dashboard": { ml: "ഡാഷ്‌ബോർഡ്", mg: "Dashboard" },
    "History": { ml: "ഹിസ്റ്ററി", mg: "History" },
    "Profile": { ml: "പ്രൊഫൈൽ", mg: "Profile" },
    "My Profile": { ml: "എന്റെ പ്രൊഫൈൽ", mg: "Ente Profile" },
    "Premium": { ml: "പ്രീമിയം", mg: "Premium" },
    "Logout": { ml: "ലോഗൗട്ട്", mg: "Logout" },
    "Login": { ml: "ലോഗിൻ", mg: "Login" },
    "Image Tools": { ml: "ഇമേജ് ടൂളുകൾ", mg: "Image Tools" },
    "PDF Tools": { ml: "PDF ടൂളുകൾ", mg: "PDF Tools" },
    "Calculators": { ml: "കാൽക്കുലേറ്ററുകൾ", mg: "Calculators" },
    "Useful Calculators.": { ml: "ഉപകാരപ്രദമായ കാൽക്കുലേറ്ററുകൾ.", mg: "Useful Calculators." },
    "AI Uses Today": { ml: "ഇന്നത്തെ AI ഉപയോഗം", mg: "Innathe AI Uses" },
    "Generate": { ml: "ഉണ്ടാക്കൂ", mg: "Generate cheyyoo" },
    "Copy": { ml: "കോപ്പി", mg: "Copy" },
    "Clear": { ml: "മായ്ക്കൂ", mg: "Clear" },
    "Welcome Back": { ml: "വീണ്ടും സ്വാഗതം", mg: "Veendum Swagatham" },
    "Choose Your Plan.": { ml: "നിങ്ങളുടെ പ്ലാൻ തിരഞ്ഞെടുക്കൂ.", mg: "Ningalude Plan Thiranjedukku." }
  };
  function applyLang(lang) {
    root.setAttribute("data-lang", lang);
    root.lang = lang === "ml" ? "ml" : "en";
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    document.querySelectorAll("[data-aih-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-aih-i18n");
      var entry = I18N[key];
      el.textContent = lang === "en" || !entry ? key : (entry[lang] || key);
    });
    document.querySelectorAll(".aih-lang button").forEach(function (b) {
      var on = b.getAttribute("data-lang-btn") === lang;
      b.classList.toggle("active", on); b.setAttribute("aria-pressed", String(on));
    });
  }
  function markTranslatable() {
    var sel = "header nav a, header .nav a, .header-btn, .logout, h1, .usage-title, #generateBtn, #copyBtn, #clearBtn";
    document.querySelectorAll(sel).forEach(function (el) {
      var text = (el.textContent || "").trim().replace(/\s+/g, " ");
      /* strip leading emoji for heading match, keep it in the label */
      var bare = text.replace(/^[^\p{L}\p{N}]+/u, "").trim();
      if (I18N[bare]) el.setAttribute("data-aih-i18n", bare);
    });
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    var btn = document.querySelector(".aih-theme");
    if (btn) btn.textContent = theme === "dark" ? "☀" : "☾";
  }

  function injectControls() {
    if (isHome) return;
    var header = document.querySelector("header");
    if (!header || header.querySelector(".aih-controls")) return;
    var wrap = document.createElement("div");
    wrap.className = "aih-controls";
    wrap.innerHTML =
      '<div class="aih-lang" role="group" aria-label="Language">' +
      '<button type="button" data-lang-btn="en">EN</button>' +
      '<button type="button" data-lang-btn="ml" title="മലയാളം" aria-label="Malayalam">മല</button>' +
      '<button type="button" data-lang-btn="mg" title="Manglish" aria-label="Manglish">MG</button></div>' +
      '<button type="button" class="aih-theme" aria-label="Dark / Light theme" title="Dark / Light">☀</button>';
    header.appendChild(wrap);
    wrap.querySelector(".aih-theme").addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
    wrap.querySelectorAll("[data-lang-btn]").forEach(function (b) {
      b.addEventListener("click", function () { applyLang(b.getAttribute("data-lang-btn")); });
    });
    setTheme(root.getAttribute("data-theme") || "dark");
    /* Logo goes home */
    var logo = header.querySelector(".logo");
    if (logo) logo.addEventListener("click", function () { goTo("index.html"); });
    /* Footer if the page has none */
    if (!document.querySelector("footer")) {
      var f = document.createElement("footer");
      f.className = "aih-footer";
      f.innerHTML = 'AI Unity Hub — by CK Izyaan · <a href="index.html">Home</a> <a href="dashboard.html">Dashboard</a> <a href="premium.html">Premium</a>';
      document.body.appendChild(f);
    }
  }

  /* ---------- smooth page transitions ---------- */
  function goTo(url) {
    document.body.classList.add("aih-leaving");
    setTimeout(function () { location.href = url; }, 190);
  }
  function initTransitions() {
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#" || /^(https?:)?\/\//.test(href) || /^(mailto:|tel:)/.test(href)) return;
      if (!/\.html(#.*)?$/.test(href) && href !== "./") return;
      e.preventDefault();
      goTo(href);
    });
    window.addEventListener("pageshow", function () { document.body.classList.remove("aih-leaving"); });
  }

  /* ---------- deep-link: open the exact tool from the URL hash ---------- */
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function activateFromHash() {
    var hash = decodeURIComponent((location.hash || "").slice(1)).trim();
    if (!hash) return;
    var lower = hash.toLowerCase();
    var btn =
      document.querySelector('[data-tab="' + hash + '"]') ||
      document.querySelector('[data-tool="' + hash + '"]') ||
      document.querySelector('[data-tool="' + lower + '"]');
    if (!btn) {
      document.querySelectorAll("[data-tab],[data-tool]").forEach(function (b) {
        var v = b.getAttribute("data-tab") || b.getAttribute("data-tool") || "";
        if (slug(v) === lower) btn = b;
      });
    }
    if (btn) { btn.click(); }
    else if (typeof window.openTool === "function" && document.getElementById(hash)) {
      try { window.openTool(hash); } catch (e) {}
      document.querySelectorAll(".tab[onclick]").forEach(function (b) {
        b.classList.toggle("active", (b.getAttribute("onclick") || "").indexOf("'" + hash + "'") !== -1);
      });
    }
    var target = document.getElementById(hash);
    if (!target) {
      document.querySelectorAll("h2").forEach(function (h) {
        if (!target && slug(h.textContent.replace(/^[^\p{L}\p{N}]+/u, "")) === lower) target = h.closest(".card,.tool,.tool-section") || h;
      });
    }
    if (target) setTimeout(function () { target.scrollIntoView({ behavior: "smooth", block: "start" }); }, 350);
  }

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("aih-in"); io.unobserve(en.target); } });
    }, { threshold: 0.06 });
    document.querySelectorAll(".card,.tool-card,.plan,.quick-card,.menu-item").forEach(function (el) {
      el.classList.add("aih-reveal"); io.observe(el);
    });
  }

  /* ---------- AI helpers: cache, skeleton, streaming fetch ---------- */
  function cacheKey(payload) {
    return "aih-ai:" + [payload.tool, payload.action, payload.tone, payload.outputLanguage, payload.text, payload.image ? "img" + payload.image.data.length : ""].join("|");
  }
  var AIH = {
    warm: warmBackend,
    cacheGet: function (payload) {
      try { var v = sessionStorage.getItem(cacheKey(payload)); return v ? JSON.parse(v) : null; } catch (e) { return null; }
    },
    cacheSet: function (payload, data) {
      try { sessionStorage.setItem(cacheKey(payload), JSON.stringify(data)); } catch (e) {}
    },
    skeleton: function (el) { if (el) { el.classList.add("aih-skeleton"); el.textContent = "Generating…"; } },
    unskeleton: function (el) { if (el) el.classList.remove("aih-skeleton", "aih-streaming"); },
    /* Compress a photo on-device (max 1024px JPEG) so caption AI can send
       it to the backend instead of downloading a heavy in-browser model
       that fails to load on phones. */
    imagePayload: async function (file) {
      var bmp = null, url = null, img = null;
      try {
        if (window.createImageBitmap) { try { bmp = await createImageBitmap(file); } catch (e) {} }
        var w, h, src;
        if (bmp) { w = bmp.width; h = bmp.height; src = bmp; }
        else {
          url = URL.createObjectURL(file);
          img = await new Promise(function (res, rej) {
            var i = new Image(); i.onload = function () { res(i); };
            i.onerror = function () { rej(new Error("Could not read this photo. Try a JPG or PNG.")); };
            i.src = url;
          });
          w = img.naturalWidth; h = img.naturalHeight; src = img;
        }
        var scale = Math.min(1, 1024 / Math.max(w, h));
        var c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(w * scale));
        c.height = Math.max(1, Math.round(h * scale));
        c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
        var dataUrl = c.toDataURL("image/jpeg", 0.82);
        return { mimeType: "image/jpeg", data: dataUrl.split(",")[1] };
      } finally {
        if (bmp && bmp.close) bmp.close();
        if (url) URL.revokeObjectURL(url);
      }
    },
    /* True only when the deployed backend accepts photo input. */
    imageSupport: async function () {
      try {
        var r = await fetch(BACKEND + "/health", { cache: "no-store" });
        var j = await r.json();
        return !!(j && j.imageSupport);
      } catch (e) { return false; }
    },
    /* POSTs to the backend asking for a stream. Works with the streaming
       backend (SSE chunks rendered as they arrive) and gracefully falls
       back to plain JSON if the deployed backend does not stream yet. */
    generate: async function (payload, idToken, outputEl) {
      var cached = AIH.cacheGet(payload);
      if (cached) {
        if (outputEl) { AIH.unskeleton(outputEl); outputEl.textContent = cached.result; }
        return Object.assign({}, cached, { cached: true });
      }
      var controller = ("AbortController" in window) ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 90000) : null;
      try {
        var response = await fetch(BACKEND + "/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + idToken },
          body: JSON.stringify(Object.assign({}, payload, { stream: true })),
          signal: controller ? controller.signal : undefined
        });
        var type = response.headers.get("content-type") || "";
        if (type.indexOf("text/event-stream") !== -1 && response.body && response.body.getReader) {
          var reader = response.body.getReader();
          var decoder = new TextDecoder();
          var buffer = "", full = "", meta = {};
          if (outputEl) { AIH.unskeleton(outputEl); outputEl.textContent = ""; outputEl.classList.add("aih-streaming"); }
          while (true) {
            var read = await reader.read();
            if (read.done) break;
            buffer += decoder.decode(read.value, { stream: true });
            var parts = buffer.split("\n\n");
            buffer = parts.pop();
            for (var i = 0; i < parts.length; i++) {
              var line = parts[i].split("\n").filter(function (l) { return l.indexOf("data:") === 0; })[0];
              if (!line) continue;
              var evt;
              try { evt = JSON.parse(line.slice(5).trim()); } catch (e) { continue; }
              if (evt.error) throw new Error(evt.error);
              if (typeof evt.chunk === "string") {
                full += evt.chunk;
                if (outputEl) outputEl.textContent = full;
              }
              if (evt.done) meta = evt;
            }
          }
          if (outputEl) outputEl.classList.remove("aih-streaming");
          var data = { result: full, aiUsesToday: meta.aiUsesToday };
          if (full) AIH.cacheSet(payload, data);
          return data;
        }
        var json = await response.json();
        if (!response.ok) throw new Error(json.error || "Server error");
        if (outputEl) { AIH.unskeleton(outputEl); outputEl.textContent = json.result || "No result received."; }
        if (json.result) AIH.cacheSet(payload, json);
        return json;
      } catch (err) {
        if (outputEl) AIH.unskeleton(outputEl);
        if (err && err.name === "AbortError") throw new Error("AI is taking too long. Please try again.");
        throw err;
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
  };
  window.AIH = AIH;


  /* ---------- session / account state in the header (all pages) ---------- */
  var FIREBASE_CONFIG = {
    apiKey:"AIzaSyA4aQj8bxLOmIdxJai3LEt6I1jV8BF0zJc",
    authDomain:"ai-unity-hub.firebaseapp.com",
    projectId:"ai-unity-hub",
    storageBucket:"ai-unity-hub.firebasestorage.app",
    messagingSenderId:"499702999885",
    appId:"1:499702999885:web:8f599c540741c39c4aa504",
    measurementId:"G-W3GGBB7VYX"
};
  function initAuthUI() {
    var page = location.pathname.split("/").pop() || "index.html";
    var header = document.querySelector("header");
    var accountBtn = null, logoutBtn = null;
    if (header && !isHome) {
      var controls = header.querySelector(".aih-controls") || header;
      accountBtn = document.createElement("a");
      accountBtn.className = "aih-account";
      accountBtn.textContent = "Login";
      accountBtn.href = page === "login.html" ? "login.html" : "login.html?next=" + encodeURIComponent(page + location.hash);
      controls.appendChild(accountBtn);
      logoutBtn = document.createElement("button");
      logoutBtn.type = "button";
      logoutBtn.className = "aih-logout";
      logoutBtn.textContent = "Logout";
      logoutBtn.title = "Logout"; logoutBtn.setAttribute("aria-label", "Logout");
      logoutBtn.style.display = "none";
      controls.appendChild(logoutBtn);
    }
    var homeLoginLinks = document.querySelectorAll('a[data-i18n="login"], a.header-login');
    Promise.all([
      import("https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/12.3.0/firebase-auth.js")
    ]).then(function (mods) {
      var appMod = mods[0], authMod = mods[1];
      var app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
      var auth = authMod.getAuth(app);
      authMod.setPersistence(auth, authMod.browserLocalPersistence).catch(function () {});
      if (logoutBtn) logoutBtn.addEventListener("click", function () {
        logoutBtn.disabled = true; logoutBtn.textContent = "Logging out…";
        authMod.signOut(auth).then(function () { location.replace("index.html"); })
          .catch(function () { logoutBtn.disabled = false; logoutBtn.textContent = "Logout"; });
      });
      authMod.onAuthStateChanged(auth, function (user) {
        window.__aihUser = user || null;
        document.documentElement.setAttribute("data-auth", user ? "in" : "out");
        if (accountBtn) {
          if (user) {
            accountBtn.textContent = (user.displayName || "My Account").split(" ")[0];
            accountBtn.href = "profile.html";
            accountBtn.title = user.email || "My Account";
            if (logoutBtn) logoutBtn.style.display = "";
          } else {
            accountBtn.textContent = "Login";
            accountBtn.href = page === "login.html" ? "login.html" : "login.html?next=" + encodeURIComponent(page + location.hash);
            if (logoutBtn) logoutBtn.style.display = "none";
          }
        }
        homeLoginLinks.forEach(function (a) {
          if (user) { a.textContent = "Dashboard"; a.href = "dashboard.html"; a.removeAttribute("data-i18n"); }
        });
      });
    }).catch(function (e) { console.warn("Session check unavailable:", e); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initAuthUI();
    warmBackend();
    markTranslatable();
    injectControls();
    applyLang(root.getAttribute("data-lang") || "en");
    initTransitions();
    initReveal();
    activateFromHash();
    window.addEventListener("hashchange", activateFromHash);
  });
})();
