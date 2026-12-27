(function initAgsSnowfallAndTheme() {
  if (window.__agsSnowfallInitialized) return;
  window.__agsSnowfallInitialized = true;

  const THEME_STORAGE_KEY = 'color-scheme';

  function hasNativeColorSchemeSupport() {
    return !!document.querySelector('meta[name="color-scheme"]');
  }

  function getStoredTheme() {
    try {
      const val = localStorage.getItem(THEME_STORAGE_KEY);
      return (val === 'light' || val === 'dark') ? val : null;
    } catch (_) {
      return null;
    }
  }

  function getSystemTheme() {
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (_) {
      return 'light';
    }
  }

  function getResolvedTheme() {
    if (!hasNativeColorSchemeSupport()) return 'dark';
    const stored = getStoredTheme();
    if (stored) return stored;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      const content = (meta.getAttribute('content') || '').trim().toLowerCase();
      if (content === 'dark') return 'dark';
      if (content === 'light') return 'light';
    }
    return 'light';
  }

  function applyThemeToDocument(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-ags-theme', resolved);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', resolved);
    }
    syncThemeButtons(resolved);
    if (typeof window.__agsOnThemeChange === 'function') {
      window.__agsOnThemeChange(resolved);
    }
  }

  function setTheme(theme, persist = true) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, resolved);
      } catch (_) {}
    }
    applyThemeToDocument(resolved);
  }

  function toggleTheme() {
    const next = getResolvedTheme() === 'dark' ? 'light' : 'dark';
    setTheme(next, true);
  }

  function syncThemeButtons(theme) {
    const isDark = theme === 'dark';
    const globalBtn = document.getElementById('agsGlobalThemeBtn');
    if (globalBtn) {
      globalBtn.classList.toggle('is-dark', isDark);
      globalBtn.setAttribute('aria-pressed', String(isDark));
      globalBtn.setAttribute('title', isDark ? 'Switch to White (Light) mode' : 'Switch to Dark mode');
      const icon = globalBtn.querySelector('.ags-theme-icon');
      const label = globalBtn.querySelector('.ags-theme-label');
      if (icon) icon.innerHTML = isDark ? '&#9728;' : '&#9790;';
      if (label) label.textContent = isDark ? 'Light' : 'Dark';
    }
    const snowBtn = document.getElementById('snowToggleBtn');
    if (snowBtn) {
      snowBtn.classList.toggle('is-dark', isDark);
    }
  }

  // Expose global helpers so index.html and other pages stay in sync
  window.__agsIsDarkTheme = () => getResolvedTheme() === 'dark';
  window.__agsSetTheme = setTheme;
  window.__agsToggleTheme = toggleTheme;

  // Only the home page (with <meta name="color-scheme">) gets Light/Dark switching.
  // All other pages stay strictly in Dark Mode.
  const isHomePage = hasNativeColorSchemeSupport();

  // Apply initial theme immediately
  const initialTheme = isHomePage
    ? (getStoredTheme() || getResolvedTheme())
    : 'dark';
  document.documentElement.setAttribute('data-ags-theme', initialTheme);

  function injectStyles() {
    if (document.getElementById('ags-snow-style')) return;
    const style = document.createElement('style');
    style.id = 'ags-snow-style';
    const nativeScheme = hasNativeColorSchemeSupport();

    const baseCss = [
      '#snow-canvas {',
      '  position: fixed;',
      '  inset: 0;',
      '  width: 100%;',
      '  height: 100%;',
      '  pointer-events: none;',
      '  z-index: 9990;',
      '}',
      '#agsFloatingControls {',
      '  position: fixed;',
      '  bottom: 24px;',
      '  left: 16px;',
      '  z-index: 9998;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '}',
      '#snowToggleBtn, #agsGlobalThemeBtn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 7px 13px;',
      '  border-radius: 9999px;',
      '  border: 1px solid rgba(148, 163, 184, 0.45);',
      '  background: rgba(255, 255, 255, 0.9);',
      '  color: #141417;',
      '  font-family: Inter, system-ui, -apple-system, sans-serif;',
      '  font-size: 12px;',
      '  font-weight: 600;',
      '  line-height: 1;',
      '  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.16);',
      '  -webkit-backdrop-filter: blur(8px);',
      '  backdrop-filter: blur(8px);',
      '  cursor: pointer;',
      '  transition: border-color 0.2s ease, transform 0.2s ease, background-color 0.2s ease, color 0.2s ease;',
      '}',
      '#snowToggleBtn:hover, #agsGlobalThemeBtn:hover {',
      '  border-color: #7C3AED;',
      '  transform: translateY(-1px);',
      '}',
      '#snowToggleBtn.is-dark, #agsGlobalThemeBtn.is-dark {',
      '  background: rgba(18, 18, 28, 0.92);',
      '  color: #F4F4F8;',
      '  border-color: rgba(139, 92, 246, 0.5);',
      '  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.45);',
      '}',
      '.ags-theme-icon {',
      '  font-size: 13px;',
      '  line-height: 1;',
      '}',
      '@media (max-width: 520px) {',
      '  #agsFloatingControls { bottom: 18px; left: 10px; gap: 6px; }',
      '  #snowToggleBtn, #agsGlobalThemeBtn { padding: 6px 10px; font-size: 11px; }',
      '}'
    ];

    // Universal High-Contrast Dark/White mode CSS for all pages that don't have native meta[name="color-scheme"] CSS variables
    const universalThemeCss = nativeScheme ? [] : [
      /* ========== DARK THEME ========== */
      'html[data-ags-theme="dark"] {',
      '  color-scheme: dark;',
      '  --ink: #F8FAFC;',
      '  --ink-soft: #CBD5E1;',
      '  --paper: #0B0B14;',
      '  --surface: #131320;',
      '  --line: #2A2A3D;',
      '  --purple-pale: #1E1535;',
      '}',
      'html[data-ags-theme="dark"] body {',
      '  background-color: #0B0B14 !important;',
      '  color: #F1F5F9 !important;',
      '  transition: background-color 0.2s ease, color 0.2s ease;',
      '}',
      /* Keep bg-[var(--ink)] navbars, footers, banners & buttons dark with white text in Dark Mode! */
      'html[data-ags-theme="dark"] [class*="bg-[var(--ink)]"],',
      'html[data-ags-theme="dark"] .bg-udemy-dark {',
      '  background-color: #111322 !important;',
      '  color: #F8FAFC !important;',
      '}',
      'html[data-ags-theme="dark"] header[class*="bg-[var(--ink)]"],',
      'html[data-ags-theme="dark"] footer[class*="bg-[var(--ink)]"] {',
      '  background-color: #0D0F1C !important;',
      '  border-color: #25283D !important;',
      '  color: #F8FAFC !important;',
      '}',
      'html[data-ags-theme="dark"] a[class*="bg-[var(--ink)]"]:hover {',
      '  background-color: #3730A3 !important;',
      '}',
      'html[data-ags-theme="dark"] main,',
      'html[data-ags-theme="dark"] section:not(.hero-dark):not([class*="bg-slate-900"]):not([class*="bg-slate-950"]):not([class*="bg-[#0f172a]"]):not([class*="bg-[#0F172A]"]):not([class*="bg-gradient-to-"]):not(#christmas-gifts) {',
      '  background-color: #0F101B !important;',
      '  color: #F1F5F9 !important;',
      '}',
      /* Override solid / high-opacity light surfaces ONLY (keep translucent bg-white/10, /15, /20 intact on dark heroes!) */
      'html[data-ags-theme="dark"] .bg-white,',
      'html[data-ags-theme="dark"] [class~="bg-white/95"],',
      'html[data-ags-theme="dark"] [class~="bg-white/90"],',
      'html[data-ags-theme="dark"] [class~="bg-white/85"],',
      'html[data-ags-theme="dark"] [class~="bg-white/80"],',
      'html[data-ags-theme="dark"] .bg-slate-50,',
      'html[data-ags-theme="dark"] [class~="bg-slate-50/90"],',
      'html[data-ags-theme="dark"] [class~="bg-slate-50/80"],',
      'html[data-ags-theme="dark"] .bg-gray-50,',
      'html[data-ags-theme="dark"] [class~="bg-gray-50/90"],',
      'html[data-ags-theme="dark"] [class~="bg-gray-50/80"],',
      'html[data-ags-theme="dark"] .bg-zinc-50,',
      'html[data-ags-theme="dark"] .bg-neutral-50,',
      'html[data-ags-theme="dark"] .bg-slate-100,',
      'html[data-ags-theme="dark"] .bg-gray-100,',
      'html[data-ags-theme="dark"] [class*="bg-[#f8fafc]"],',
      'html[data-ags-theme="dark"] [class*="bg-[#FAFAFB]"],',
      'html[data-ags-theme="dark"] [class*="bg-[#fafafa]"],',
      'html[data-ags-theme="dark"] [class*="bg-[#ffffff]"],',
      'html[data-ags-theme="dark"] [class*="bg-[#fff]"],',
      'html[data-ags-theme="dark"] .month-module-card,',
      'html[data-ags-theme="dark"] .card,',
      'html[data-ags-theme="dark"] .info-card,',
      'html[data-ags-theme="dark"] .course-card,',
      'html[data-ags-theme="dark"] .benefit-card,',
      'html[data-ags-theme="dark"] .module-card,',
      'html[data-ags-theme="dark"] .stat-card,',
      'html[data-ags-theme="dark"] .auth-card,',
      'html[data-ags-theme="dark"] .login-card,',
      'html[data-ags-theme="dark"] .signup-card,',
      'html[data-ags-theme="dark"] .form-card,',
      'html[data-ags-theme="dark"] .panel,',
      'html[data-ags-theme="dark"] .solution-box,',
      'html[data-ags-theme="dark"] .wall-sticker,',
      'html[data-ags-theme="dark"] .sticker-lavender,',
      'html[data-ags-theme="dark"] .sticker-mint,',
      'html[data-ags-theme="dark"] .sticker-sky,',
      'html[data-ags-theme="dark"] header.bg-white,',
      'html[data-ags-theme="dark"] nav.bg-white,',
      'html[data-ags-theme="dark"] footer.bg-white {',
      '  background: #161827 !important;',
      '  background-color: #161827 !important;',
      '  color: #F1F5F9 !important;',
      '  border-color: #2D3148 !important;',
      '}',
      'html[data-ags-theme="dark"] .wall-sticker mark {',
      '  background-color: rgba(250, 204, 21, 0.2) !important;',
      '  color: #FDE68A !important;',
      '  padding: 0.05em 0.3em;',
      '  border-radius: 4px;',
      '}',
      'html[data-ags-theme="dark"] .wall-sticker.sticker-lavender mark {',
      '  background-color: rgba(139, 92, 246, 0.28) !important;',
      '  color: #DDD6FE !important;',
      '}',
      'html[data-ags-theme="dark"] .wall-sticker.sticker-mint mark {',
      '  background-color: rgba(16, 185, 129, 0.25) !important;',
      '  color: #A7F3D0 !important;',
      '}',
      'html[data-ags-theme="dark"] .wall-sticker.sticker-sky mark {',
      '  background-color: rgba(14, 165, 233, 0.25) !important;',
      '  color: #BAE6FD !important;',
      '}',
      'html[data-ags-theme="dark"] .wall-sticker-quote,',
      'html[data-ags-theme="dark"] .wall-sticker-author h4 {',
      '  color: #F8FAFC !important;',
      '}',
      'html[data-ags-theme="dark"] .wall-sticker-author p {',
      '  color: #CBD5E1 !important;',
      '}',
      'html[data-ags-theme="dark"] .wall-sticker-author {',
      '  border-color: #2D3148 !important;',
      '}',
      /* Override light gradients (e.g. from-white, from-amber-50) in dark mode */
      'html[data-ags-theme="dark"] [class*="from-white"],',
      'html[data-ags-theme="dark"] [class*="from-slate-50"],',
      'html[data-ags-theme="dark"] [class*="from-gray-50"],',
      'html[data-ags-theme="dark"] [class*="from-amber-50"],',
      'html[data-ags-theme="dark"] [class*="from-orange-50"],',
      'html[data-ags-theme="dark"] [class*="from-purple-50"],',
      'html[data-ags-theme="dark"] [class*="from-indigo-50"],',
      'html[data-ags-theme="dark"] [class*="from-blue-50"] {',
      '  background-image: none !important;',
      '  background-color: #171929 !important;',
      '  color: #F1F5F9 !important;',
      '}',
      'html[data-ags-theme="dark"] .problem-box {',
      '  background-color: #2E1319 !important;',
      '  border-color: #7F1D1D !important;',
      '  color: #FECACA !important;',
      '}',
      'html[data-ags-theme="dark"] .bg-purple-50,',
      'html[data-ags-theme="dark"] .bg-purple-100,',
      'html[data-ags-theme="dark"] .bg-indigo-50,',
      'html[data-ags-theme="dark"] .bg-indigo-100,',
      'html[data-ags-theme="dark"] .bg-blue-50,',
      'html[data-ags-theme="dark"] .bg-blue-100,',
      'html[data-ags-theme="dark"] .bg-sky-50,',
      'html[data-ags-theme="dark"] .bg-sky-100 {',
      '  background-color: #1E1B42 !important;',
      '  color: #E0E7FF !important;',
      '  border-color: #4338CA !important;',
      '}',
      'html[data-ags-theme="dark"] .bg-emerald-50,',
      'html[data-ags-theme="dark"] .bg-emerald-100,',
      'html[data-ags-theme="dark"] .bg-green-50,',
      'html[data-ags-theme="dark"] .bg-green-100 {',
      '  background-color: #0D2F24 !important;',
      '  color: #A7F3D0 !important;',
      '  border-color: #059669 !important;',
      '}',
      'html[data-ags-theme="dark"] .bg-amber-50,',
      'html[data-ags-theme="dark"] .bg-amber-100,',
      'html[data-ags-theme="dark"] .bg-yellow-50,',
      'html[data-ags-theme="dark"] .bg-yellow-100 {',
      '  background-color: #2E230A !important;',
      '  color: #FDE68A !important;',
      '  border-color: #B45309 !important;',
      '}',
      'html[data-ags-theme="dark"] .bg-red-50,',
      'html[data-ags-theme="dark"] .bg-red-100 {',
      '  background-color: #311218 !important;',
      '  color: #FECACA !important;',
      '  border-color: #DC2626 !important;',
      '}',
      /* High-contrast readable dark-mode headings & text (NEVER invert text inside bright badges/buttons!) */
      'html[data-ags-theme="dark"] h1:not([class*="text-yellow"]):not([class*="text-amber"]):not([class*="text-emerald"]):not([class*="text-transparent"]):not([class*="bg-yellow"]):not([class*="bg-amber"]),',
      'html[data-ags-theme="dark"] h2:not([class*="text-yellow"]):not([class*="text-amber"]):not([class*="text-emerald"]):not([class*="text-transparent"]):not([class*="bg-yellow"]):not([class*="bg-amber"]),',
      'html[data-ags-theme="dark"] h3:not([class*="text-yellow"]):not([class*="text-amber"]):not([class*="text-emerald"]):not([class*="text-transparent"]):not([class*="bg-yellow"]):not([class*="bg-amber"]),',
      'html[data-ags-theme="dark"] h4:not([class*="text-yellow"]):not([class*="text-amber"]):not([class*="text-emerald"]):not([class*="text-transparent"]):not([class*="bg-yellow"]):not([class*="bg-amber"]) {',
      '  color: #F8FAFC !important;',
      '}',
      'html[data-ags-theme="dark"] .text-gray-900:not([class*="bg-yellow"]):not([class*="bg-amber"]):not([class*="bg-emerald"]):not([class*="bg-sky"]):not([class*="bg-lime"]):not([class*="bg-cyan"]):not([class*="bg-[#FDE047]"]):not([class*="bg-[#FEF08A]"]),',
      'html[data-ags-theme="dark"] .text-slate-900:not([class*="bg-yellow"]):not([class*="bg-amber"]):not([class*="bg-emerald"]):not([class*="bg-sky"]):not([class*="bg-lime"]):not([class*="bg-cyan"]):not([class*="bg-[#FDE047]"]):not([class*="bg-[#FEF08A]"]),',
      'html[data-ags-theme="dark"] .text-slate-950:not([class*="bg-yellow"]):not([class*="bg-amber"]):not([class*="bg-emerald"]):not([class*="bg-sky"]):not([class*="bg-lime"]):not([class*="bg-cyan"]):not([class*="bg-[#FDE047]"]):not([class*="bg-[#FEF08A]"]),',
      'html[data-ags-theme="dark"] .text-zinc-900:not([class*="bg-yellow"]):not([class*="bg-amber"]):not([class*="bg-emerald"]):not([class*="bg-sky"]):not([class*="bg-[#FDE047]"]),',
      'html[data-ags-theme="dark"] .text-black:not([class*="bg-yellow"]):not([class*="bg-amber"]):not([class*="bg-emerald"]):not([class*="bg-sky"]):not([class*="bg-[#FDE047]"]),',
      'html[data-ags-theme="dark"] .text-gray-800:not([class*="bg-yellow"]):not([class*="bg-amber"]):not([class*="bg-emerald"]):not([class*="bg-sky"]):not([class*="bg-[#FDE047]"]),',
      'html[data-ags-theme="dark"] .text-slate-800:not([class*="bg-yellow"]):not([class*="bg-amber"]):not([class*="bg-emerald"]):not([class*="bg-sky"]):not([class*="bg-[#FDE047]"]),',
      'html[data-ags-theme="dark"] .text-gray-700:not([class*="bg-yellow"]):not([class*="bg-amber"]):not([class*="bg-emerald"]):not([class*="bg-sky"]):not([class*="bg-[#FDE047]"]),',
      'html[data-ags-theme="dark"] .text-slate-700:not([class*="bg-yellow"]):not([class*="bg-amber"]):not([class*="bg-emerald"]):not([class*="bg-sky"]):not([class*="bg-[#FDE047]"]),',
      'html[data-ags-theme="dark"] [class*="text-[#141417]"],',
      'html[data-ags-theme="dark"] [class*="text-[#1e293b]"],',
      'html[data-ags-theme="dark"] [class*="text-[#0f172a]"],',
      'html[data-ags-theme="dark"] .text-purple-900,',
      'html[data-ags-theme="dark"] .text-purple-800,',
      'html[data-ags-theme="dark"] .text-indigo-900,',
      'html[data-ags-theme="dark"] .text-indigo-800,',
      'html[data-ags-theme="dark"] .text-blue-900,',
      'html[data-ags-theme="dark"] .text-blue-800 {',
      '  color: #F1F5F9 !important;',
      '}',
      'html[data-ags-theme="dark"] .text-emerald-800,',
      'html[data-ags-theme="dark"] .text-emerald-900,',
      'html[data-ags-theme="dark"] .text-green-800 {',
      '  color: #6EE7B7 !important;',
      '}',
      'html[data-ags-theme="dark"] .text-amber-950,',
      'html[data-ags-theme="dark"] .text-amber-900,',
      'html[data-ags-theme="dark"] .text-amber-800 {',
      '  color: #FDE68A !important;',
      '}',
      'html[data-ags-theme="dark"] .text-red-800,',
      'html[data-ags-theme="dark"] .text-red-900 {',
      '  color: #FCA5A5 !important;',
      '}',
      'html[data-ags-theme="dark"] .text-gray-600,',
      'html[data-ags-theme="dark"] .text-slate-600,',
      'html[data-ags-theme="dark"] .text-gray-500,',
      'html[data-ags-theme="dark"] .text-slate-500,',
      'html[data-ags-theme="dark"] .text-gray-400,',
      'html[data-ags-theme="dark"] .text-slate-400 {',
      '  color: #CBD5E1 !important;',
      '}',
      /* Guarantee dark ink on bright yellow/amber/emerald/sky/purple buttons & badges in Dark Mode! */
      'html[data-ags-theme="dark"] .bg-yellow-300,',
      'html[data-ags-theme="dark"] .bg-yellow-400,',
      'html[data-ags-theme="dark"] .bg-amber-300,',
      'html[data-ags-theme="dark"] .bg-amber-400,',
      'html[data-ags-theme="dark"] .bg-emerald-300,',
      'html[data-ags-theme="dark"] .bg-emerald-400,',
      'html[data-ags-theme="dark"] .bg-emerald-500,',
      'html[data-ags-theme="dark"] .bg-sky-400,',
      'html[data-ags-theme="dark"] .bg-purple-400,',
      'html[data-ags-theme="dark"] [class*="bg-[#FDE047]"],',
      'html[data-ags-theme="dark"] [class*="bg-[#FEF08A]"] {',
      '  color: #0F172A !important;',
      '}',
      'html[data-ags-theme="dark"] .border-gray-100,',
      'html[data-ags-theme="dark"] .border-gray-200,',
      'html[data-ags-theme="dark"] .border-gray-300,',
      'html[data-ags-theme="dark"] .border-slate-100,',
      'html[data-ags-theme="dark"] .border-slate-200,',
      'html[data-ags-theme="dark"] .border-slate-300,',
      'html[data-ags-theme="dark"] .border-purple-200,',
      'html[data-ags-theme="dark"] .border-indigo-200 {',
      '  border-color: #2D3148 !important;',
      '}',
      'html[data-ags-theme="dark"] input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]),',
      'html[data-ags-theme="dark"] textarea,',
      'html[data-ags-theme="dark"] select {',
      '  background-color: #1C1F33 !important;',
      '  color: #F8FAFC !important;',
      '  border-color: #3B405E !important;',
      '}',
      'html[data-ags-theme="dark"] input::placeholder,',
      'html[data-ags-theme="dark"] textarea::placeholder {',
      '  color: #94A3B8 !important;',
      '}',
      /* Auth pages (.glass-container: login.html, signup.html) — cohesive dark glass card & NO placeholder/floating-label overlap! */
      'html[data-ags-theme="dark"] .glass-container {',
      '  --text-main: #F8FAFC;',
      '  --text-muted: #CBD5E1;',
      '  --input-border: #475569;',
      '  --primary: #818CF8;',
      '  --primary-hover: #A5B4FC;',
      '  background: rgba(15, 23, 42, 0.88) !important;',
      '  border-color: rgba(148, 163, 184, 0.28) !important;',
      '  box-shadow: 0 25px 60px -12px rgba(0, 0, 0, 0.65) !important;',
      '  color: #F8FAFC !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .title {',
      '  color: #F8FAFC !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .input-field {',
      '  background-color: #1E293B !important;',
      '  color: #F8FAFC !important;',
      '  border-color: transparent !important;',
      '  border-bottom: 2px solid #475569 !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .input-field:focus {',
      '  background-color: #263349 !important;',
      '  border-bottom-color: #818CF8 !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .input-field::placeholder {',
      '  color: transparent !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .floating-label {',
      '  color: #CBD5E1 !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .input-field:focus ~ .floating-label,',
      'html[data-ags-theme="dark"] .glass-container .input-field:not(:placeholder-shown) ~ .floating-label {',
      '  color: #A5B4FC !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .eye-icon,',
      'html[data-ags-theme="dark"] .glass-container .eye-toggle {',
      '  color: #CBD5E1 !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .eye-icon:hover,',
      'html[data-ags-theme="dark"] .glass-container .eye-toggle:hover {',
      '  color: #FFFFFF !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .forgot-pass,',
      'html[data-ags-theme="dark"] .glass-container .footer-text a {',
      '  color: #A5B4FC !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .footer-text,',
      'html[data-ags-theme="dark"] .glass-container .divider {',
      '  color: #CBD5E1 !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .divider::before,',
      'html[data-ags-theme="dark"] .glass-container .divider::after {',
      '  background: #475569 !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .btn-google {',
      '  background: #1E293B !important;',
      '  color: #F8FAFC !important;',
      '  border-color: #475569 !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .btn-google:hover {',
      '  background: #334155 !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .password-rules {',
      '  background: rgba(30, 41, 59, 0.85) !important;',
      '  border-color: #475569 !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .rule-item {',
      '  color: #CBD5E1 !important;',
      '}',
      'html[data-ags-theme="dark"] .glass-container .rule-item.valid {',
      '  color: #4ADE80 !important;',
      '}',
      'html[data-ags-theme="dark"] table tr,',
      'html[data-ags-theme="dark"] table td,',
      'html[data-ags-theme="dark"] table th {',
      '  border-color: #2D3148 !important;',
      '  color: #E2E8F0 !important;',
      '}',
      'html[data-ags-theme="dark"] table thead {',
      '  background-color: #1C1F33 !important;',
      '  color: #F8FAFC !important;',
      '}',

      /* ========== LIGHT THEME (Crisp High-Contrast Visibility) ========== */
      'html[data-ags-theme="light"] {',
      '  color-scheme: light;',
      '  --ink: #0F172A;',
      '  --ink-soft: #334155;',
      '  --paper: #FFFFFF;',
      '  --surface: #F8FAFC;',
      '  --line: #CBD5E1;',
      '}',
      'html[data-ags-theme="light"] body {',
      '  background-color: #F8FAFC !important;',
      '  color: #0F172A !important;',
      '  transition: background-color 0.2s ease, color 0.2s ease;',
      '}',
      'html[data-ags-theme="light"] input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]),',
      'html[data-ags-theme="light"] textarea,',
      'html[data-ags-theme="light"] select {',
      '  background-color: #FFFFFF !important;',
      '  color: #0F172A !important;',
      '  border-color: #CBD5E1 !important;',
      '}',
      'html[data-ags-theme="light"] input::placeholder,',
      'html[data-ags-theme="light"] textarea::placeholder {',
      '  color: #64748B !important;',
      '}',
      'html[data-ags-theme="light"] .text-gray-400,',
      'html[data-ags-theme="light"] .text-slate-400 {',
      '  color: #475569;',
      '}',
      'html[data-ags-theme="light"] .text-gray-500,',
      'html[data-ags-theme="light"] .text-slate-500 {',
      '  color: #334155;',
      '}',
      /* Protect white text inside dark-bg containers in Light Mode */
      'html[data-ags-theme="light"] .bg-slate-900,',
      'html[data-ags-theme="light"] .bg-slate-950,',
      'html[data-ags-theme="light"] .bg-gray-900,',
      'html[data-ags-theme="light"] [class*="bg-[#0f172a]"],',
      'html[data-ags-theme="light"] [class*="bg-[#0F172A]"] {',
      '  color: #F8FAFC;',
      '}',
      'html[data-ags-theme="light"] .bg-slate-900 .text-slate-400,',
      'html[data-ags-theme="light"] .bg-slate-950 .text-slate-400,',
      'html[data-ags-theme="light"] [class*="bg-[#0f172a]"] .text-slate-400,',
      'html[data-ags-theme="light"] [class*="bg-[#0F172A]"] .text-slate-400 {',
      '  color: #CBD5E1;',
      '}'
    ];

    style.textContent = baseCss.concat(universalThemeCss).join('\n');
    document.head.appendChild(style);
  }

  function mount() {
    if (!document.body) return;
    injectStyles();

    // Floating controls container (Snow toggle + Global White/Dark toggle on pages without one)
    let controlsWrap = document.getElementById('agsFloatingControls');
    if (!controlsWrap) {
      controlsWrap = document.createElement('div');
      controlsWrap.id = 'agsFloatingControls';
      document.body.appendChild(controlsWrap);
    }

    // Remove any legacy Pause snow button if present
    const existingSnowBtn = document.getElementById('snowToggleBtn');
    if (existingSnowBtn) existingSnowBtn.remove();
    const toggleBtn = null;
    const toggleLabel = null;

    // Non-home pages are strictly Dark Mode only — remove any floating Light/Dark toggle button.
    const existingThemeBtn = document.getElementById('agsGlobalThemeBtn');
    if (!isHomePage && existingThemeBtn) existingThemeBtn.remove();

    const hasNavbarThemeBtn = document.querySelector('[data-theme-toggle]');
    if (isHomePage && hasNavbarThemeBtn) {
      document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setTimeout(() => {
            const resolved = getResolvedTheme();
            document.documentElement.setAttribute('data-ags-theme', resolved);
            syncThemeButtons(resolved);
          }, 0);
        });
      });
    }

    window.addEventListener('storage', (e) => {
      if (e.key === THEME_STORAGE_KEY) {
        if (!isHomePage) {
          document.documentElement.setAttribute('data-ags-theme', 'dark');
          return;
        }
        const next = (e.newValue === 'light' || e.newValue === 'dark') ? e.newValue : 'light';
        applyThemeToDocument(next);
      }
    });

    syncThemeButtons(isHomePage ? getResolvedTheme() : 'dark');

    // ================= CANVAS SNOW + BOTTOM ACCUMULATION + PLOW TRUCK + CARD SNOW =================
    let canvas = document.getElementById('snow-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'snow-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let isSnowActive = !reducedMotionQuery.matches;
    let rafId = null;

    // Snow bank heightmap at the bottom of the viewport
    const BIN_SIZE = 4;
    let numBins = 0;
    let snowBank = new Float32Array(0);
    const MAX_BANK_HEIGHT = 32;

    // Ambient falling flakes & swept/mouse falling snow particles
    const ambientFlakes = [];
    const fallingParticles = [];
    const sprayParticles = [];
    const MAX_FALLING = 220;
    const MAX_SPRAY = 90;

    // Snowplow / Snow-Cleaning Truck state
    const truck = {
      active: false,
      dir: 1, // 1 = left->right, -1 = right->left
      x: -140,
      speed: 2.35,
      wheelAngle: 0,
      exhaustTimer: 0,
      cooldown: 220, // ~3.5s after open so user sees it cleaning quickly!
      width: 96,
      height: 44
    };

    // Card snow state (WeakMap for cleanup + array for fast rendering)
    const cardStateMap = new WeakMap();
    let trackedCards = [];
    let cardScanTick = 0;
    const CARD_COL_WIDTH = 10;

    const CARD_SELECTOR = [
      '.course-card',
      '.ai-school-card',
      '.month-module-card',
      '.problem-box',
      '.solution-box',
      '.benefit-card',
      '.module-card',
      '.stat-card',
      '.info-card',
      '.feature-card',
      '.card',
      'article',
      'section .rounded-2xl.border',
      'section .rounded-xl.border',
      '#demand .rounded-2xl'
    ].join(',');

    function initSnowBank(preserve = false) {
      const nextBins = Math.max(20, Math.ceil(width / BIN_SIZE) + 1);
      const nextBank = new Float32Array(nextBins);
      for (let i = 0; i < nextBins; i++) {
        if (preserve && snowBank.length > 0) {
          const oldIdx = Math.min(snowBank.length - 1, Math.floor((i / nextBins) * snowBank.length));
          nextBank[i] = snowBank[oldIdx];
        } else {
          // Gentle cozy initial drift so bottom snow is visible immediately
          const wave = Math.sin(i * 0.14) * 3.2 + Math.cos(i * 0.05) * 2.5 + 9.5;
          nextBank[i] = Math.max(4, wave);
        }
      }
      numBins = nextBins;
      snowBank = nextBank;
    }

    function addSnowToBank(x, amount) {
      if (numBins === 0) return;
      const idx = Math.floor(x / BIN_SIZE);
      const spread = 3;
      for (let k = -spread; k <= spread; k++) {
        const bi = idx + k;
        if (bi < 0 || bi >= numBins) continue;
        const falloff = 1 - Math.abs(k) / (spread + 1);
        snowBank[bi] = Math.min(MAX_BANK_HEIGHT, snowBank[bi] + amount * falloff);
      }
    }

    function diffuseSnowBank() {
      // Soft natural leveling of snowdrifts
      for (let i = 1; i < numBins - 1; i++) {
        const avg = (snowBank[i - 1] + snowBank[i] * 2 + snowBank[i + 1]) * 0.25;
        snowBank[i] = snowBank[i] * 0.86 + avg * 0.14;
      }
    }

    function getAverageSnowHeight() {
      if (numBins === 0) return 0;
      let sum = 0;
      for (let i = 0; i < numBins; i++) sum += snowBank[i];
      return sum / numBins;
    }

    function getBankHeightAt(x) {
      if (numBins === 0) return 0;
      const idx = Math.max(0, Math.min(numBins - 1, Math.floor(x / BIN_SIZE)));
      return snowBank[idx];
    }

    function isInsideExcludedContainer(el) {
      return !!el.closest('header, nav, footer, #christmasSplash, #giftRevealModal, #agsFloatingControls, .gopu-chat, #gopu-chatbot-container');
    }

    function scanCards() {
      const candidates = document.querySelectorAll(CARD_SELECTOR);
      const accepted = [];
      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        if (isInsideExcludedContainer(el)) continue;
        // Skip hidden or tiny or giant layout containers
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 150 || rect.height < 64) continue;
        if (rect.width > width * 0.96 && rect.height > 520) continue;

        // Avoid placing snow on a card nested directly inside another accepted card
        let nested = false;
        for (let j = 0; j < accepted.length; j++) {
          if (accepted[j].contains(el)) {
            nested = true;
            break;
          }
        }
        if (nested) continue;

        accepted.push(el);
        if (!cardStateMap.has(el)) {
          const colsCount = Math.max(8, Math.ceil(rect.width / CARD_COL_WIDTH));
          // Start empty (0) so snow forms SLOWLY instead of appearing full by default
          const cols = new Float32Array(colsCount);
          cardStateMap.set(el, {
            cols,
            lastWidth: rect.width,
            regrowSeed: Math.random() * 10
          });
        }
      }
      trackedCards = accepted;
    }

    function ensureCardCols(el, widthPx) {
      let state = cardStateMap.get(el);
      const needed = Math.max(8, Math.ceil(widthPx / CARD_COL_WIDTH));
      if (!state || Math.abs(state.lastWidth - widthPx) > 18) {
        const cols = new Float32Array(needed);
        for (let c = 0; c < needed; c++) {
          if (state && state.cols.length > 0) {
            const oldIdx = Math.min(state.cols.length - 1, Math.floor((c / needed) * state.cols.length));
            cols[c] = state.cols[oldIdx];
          } else {
            cols[c] = 0;
          }
        }
        state = { cols, lastWidth: widthPx, regrowSeed: state ? state.regrowSeed : Math.random() * 10 };
        cardStateMap.set(el, state);
      }
      return state;
    }

    function spawnCardFallParticle(x, y, vxBase, rBase) {
      if (fallingParticles.length >= MAX_FALLING) {
        fallingParticles.shift();
      }
      fallingParticles.push({
        x,
        y,
        r: rBase || (2 + Math.random() * 2.4),
        vx: vxBase + (Math.random() - 0.5) * 1.4,
        vy: -0.6 + Math.random() * 1.2,
        gravity: 0.08 + Math.random() * 0.06,
        alpha: 0.9,
        fromCard: true,
        life: 0
      });
    }

    function spawnMouseFlake(x, y, dx, dy) {
      if (fallingParticles.length >= MAX_FALLING) return;
      fallingParticles.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 8,
        r: 1.4 + Math.random() * 1.6,
        vx: dx * 0.04 + (Math.random() - 0.5) * 0.8,
        vy: Math.max(0.4, dy * 0.02 + 0.5 + Math.random() * 0.8),
        gravity: 0.025,
        alpha: 0.55 + Math.random() * 0.3,
        fromCard: false,
        life: 0
      });
    }

    function spawnPlowSpray(x, y, dir) {
      if (sprayParticles.length >= MAX_SPRAY) {
        sprayParticles.shift();
      }
      sprayParticles.push({
        x,
        y,
        r: 1.5 + Math.random() * 2.6,
        vx: dir * (1.4 + Math.random() * 2.8),
        vy: -(1.8 + Math.random() * 3.0),
        gravity: 0.14,
        alpha: 0.92,
        life: 0,
        maxLife: 24 + Math.floor(Math.random() * 18)
      });
    }

    function cleanCardSnowAtPointer(px, py, dx) {
      if (!isSnowActive) return;
      const brushRadius = 38;
      for (let i = 0; i < trackedCards.length; i++) {
        const el = trackedCards[i];
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > height) continue;
        // Skip cards under fixed top navbar
        if (rect.top < 62) continue;
        if (py < rect.top - 26 || py > rect.top + 38) continue;
        if (px < rect.left - 18 || px > rect.right + 18) continue;

        const state = ensureCardCols(el, rect.width);
        const colW = rect.width / state.cols.length;
        let cleanedAny = false;
        for (let c = 0; c < state.cols.length; c++) {
          const cx = rect.left + (c + 0.5) * colW;
          const dist = Math.abs(cx - px);
          if (dist < brushRadius && state.cols[c] > 0.06) {
            const strength = (1 - dist / brushRadius);
            const removed = Math.min(state.cols[c], 0.55 + strength * 0.45);
            state.cols[c] = Math.max(0, state.cols[c] - removed);
            if (removed > 0.12) {
              cleanedAny = true;
              const numP = removed > 0.5 ? 2 : 1;
              for (let p = 0; p < numP; p++) {
                spawnCardFallParticle(
                  cx,
                  rect.top - 2,
                  Math.max(-3.2, Math.min(3.2, dx * 0.09)),
                  2.2 + removed * 2.1
                );
              }
            }
          }
        }
        if (cleanedAny) {
          // Slight soft sparkle pulse on cursor sweep
          spawnCardFallParticle(px, rect.top, dx * 0.05, 1.8);
        }
      }
    }

    function createAmbientFlake(startTop) {
      return {
        x: Math.random() * width,
        y: startTop ? -Math.random() * 40 : Math.random() * height,
        r: 1.3 + Math.random() * 2.2,
        vy: 0.55 + Math.random() * 1.0,
        vx: (Math.random() - 0.5) * 0.35,
        swayAmp: 0.2 + Math.random() * 0.45,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.018,
        alpha: 0.42 + Math.random() * 0.38,
        isCrystal: Math.random() < 0.2,
        spin: Math.random() * Math.PI,
        spinSpeed: (Math.random() - 0.5) * 0.025
      };
    }

    function syncAmbientFlakeCount() {
      const target = Math.min(58, Math.max(24, Math.floor(width / 24)));
      while (ambientFlakes.length < target) {
        ambientFlakes.push(createAmbientFlake(false));
      }
      if (ambientFlakes.length > target) ambientFlakes.length = target;
    }

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initSnowBank(true);
      syncAmbientFlakeCount();
      scanCards();
    }

    function drawSnowflake(flake, opacity, darkTheme) {
      ctx.save();
      ctx.translate(flake.x, flake.y);

      if (flake.isCrystal && flake.r >= 2.2) {
        ctx.rotate(flake.spin);
        const arm = flake.r * 1.35;
        ctx.strokeStyle = darkTheme
          ? `rgba(226, 232, 240, ${opacity})`
          : `rgba(129, 140, 248, ${opacity * 0.6})`;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI) / 3;
          ctx.moveTo(-Math.cos(a) * arm, -Math.sin(a) * arm);
          ctx.lineTo(Math.cos(a) * arm, Math.sin(a) * arm);
        }
        ctx.stroke();
      }

      if (!darkTheme) {
        ctx.beginPath();
        ctx.arc(0, 0, flake.r + 0.85, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${opacity * 0.22})`;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, flake.r, 0, Math.PI * 2);
      ctx.fillStyle = darkTheme
        ? `rgba(255, 255, 255, ${opacity})`
        : `rgba(255, 255, 255, ${Math.min(0.96, opacity + 0.14)})`;
      ctx.fill();
      ctx.restore();
    }

    function getStickyTopLimit() {
      let limit = 0;
      const header = document.querySelector('header');
      if (header) {
        const hr = header.getBoundingClientRect();
        if (hr.bottom > 0 && hr.top <= 4) limit = Math.max(limit, hr.bottom);
      }
      const stickyBar = document.querySelector('.sticky.z-40');
      if (stickyBar) {
        const sr = stickyBar.getBoundingClientRect();
        if (sr.bottom > 0 && sr.top <= limit + 8) limit = Math.max(limit, sr.bottom);
      }
      return limit + 6;
    }

    function drawCardSnowCaps(darkTheme) {
      // Hide card snow caps if the Christmas splash poster is still visible
      const splash = document.getElementById('christmasSplash');
      if (splash && !splash.classList.contains('is-hidden') && splash.style.display !== 'none') {
        return;
      }

      const stickyLimit = getStickyTopLimit();

      for (let i = 0; i < trackedCards.length; i++) {
        const el = trackedCards[i];
        if (!el.isConnected) continue;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > height || rect.width < 120) continue;
        // Skip cards scrolled beneath sticky navbar or category strip
        if (rect.top < stickyLimit) continue;

        const state = ensureCardCols(el, rect.width);
        const cols = state.cols;
        const colW = rect.width / cols.length;

        // Slowly form snow on card tops over time (organic gentle accumulation)
        for (let c = 0; c < cols.length; c++) {
          const edgeFade = Math.min(1, Math.min(c + 1, cols.length - c) / 2.2);
          if (cols[c] < edgeFade) {
            const organicWave = 0.55 + 0.45 * Math.sin(c * 0.7 + state.regrowSeed);
            cols[c] = Math.min(edgeFade, cols[c] + 0.00038 * organicWave);
          }
        }

        // Check if any snow exists on this card
        let hasSnow = false;
        for (let c = 0; c < cols.length; c++) {
          if (cols[c] > 0.04) {
            hasSnow = true;
            break;
          }
        }
        if (!hasSnow) continue;

        // Draw continuous fluffy snow segments (skipping wiped gaps!)
        let segStart = -1;
        for (let c = 0; c <= cols.length; c++) {
          const val = c < cols.length ? cols[c] : 0;
          if (val > 0.04 && segStart === -1) {
            segStart = c;
          } else if (val <= 0.04 && segStart !== -1) {
            drawSnowSegment(rect, cols, segStart, c - 1, colW, darkTheme);
            segStart = -1;
          }
        }
      }
    }

    function drawSnowSegment(rect, cols, startIdx, endIdx, colW, darkTheme) {
      const startX = rect.left + startIdx * colW;
      const endX = rect.left + (endIdx + 1) * colW;
      const baseY = rect.top + 3;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(startX, baseY + 1);
      for (let c = startIdx; c <= endIdx; c++) {
        const cx = rect.left + (c + 0.5) * colW;
        const bump = Math.sin(c * 1.4) * 1.2;
        const h = cols[c] * 10.5 + bump * cols[c];
        ctx.lineTo(cx, baseY - Math.max(1, h));
      }
      ctx.lineTo(endX, baseY + 1);
      // Soft little rounded drip along underside of top edge
      for (let c = endIdx; c >= startIdx; c--) {
        const cx = rect.left + (c + 0.5) * colW;
        const drip = cols[c] > 0.6 && (c % 5 === 0) ? 3.5 : 1.2;
        ctx.lineTo(cx, baseY + drip);
      }
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, baseY - 12, 0, baseY + 4);
      if (darkTheme) {
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        grad.addColorStop(0.7, 'rgba(224, 242, 254, 0.9)');
        grad.addColorStop(1, 'rgba(186, 230, 253, 0.72)');
      } else {
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        grad.addColorStop(0.75, 'rgba(241, 245, 249, 0.94)');
        grad.addColorStop(1, 'rgba(203, 213, 225, 0.78)');
      }
      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle shadow rim so white snow pops nicely even on white cards!
      ctx.strokeStyle = darkTheme
        ? 'rgba(148, 163, 184, 0.28)'
        : 'rgba(100, 116, 139, 0.28)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    }

    function drawSnowBank(darkTheme) {
      if (numBins < 2) return;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let i = 0; i < numBins; i++) {
        const x = i * BIN_SIZE;
        const y = height - snowBank[i];
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, height - MAX_BANK_HEIGHT, 0, height);
      if (darkTheme) {
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        grad.addColorStop(0.45, 'rgba(226, 232, 240, 0.92)');
        grad.addColorStop(1, 'rgba(186, 230, 253, 0.88)');
      } else {
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        grad.addColorStop(0.5, 'rgba(241, 245, 249, 0.96)');
        grad.addColorStop(1, 'rgba(203, 213, 225, 0.94)');
      }
      ctx.fillStyle = grad;
      ctx.fill();

      // Top shimmering edge line
      ctx.beginPath();
      for (let i = 0; i < numBins; i++) {
        const x = i * BIN_SIZE;
        const y = height - snowBank[i];
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = darkTheme
        ? 'rgba(255, 255, 255, 0.95)'
        : 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    function updateAndDrawTruck(darkTheme, time) {
      if (!truck.active) {
        truck.cooldown--;
        const avg = getAverageSnowHeight();
        if (truck.cooldown <= 0 && (avg >= 7.5 || truck.cooldown <= -120)) {
          truck.active = true;
          truck.dir = truck.dir === 1 ? 1 : -1;
          truck.x = truck.dir === 1 ? -120 : width + 120;
        }
        return;
      }

      truck.x += truck.speed * truck.dir;
      truck.wheelAngle += 0.28 * truck.dir;

      // Clear snow right in front of the plow blade!
      const bladeX = truck.dir === 1 ? truck.x + 56 : truck.x - 56;
      const clearMin = Math.floor((bladeX - 18) / BIN_SIZE);
      const clearMax = Math.floor((bladeX + 18) / BIN_SIZE);
      let pushedAmount = 0;
      for (let bi = clearMin; bi <= clearMax; bi++) {
        if (bi < 0 || bi >= numBins) continue;
        if (snowBank[bi] > 1.2) {
          pushedAmount += snowBank[bi];
          snowBank[bi] = Math.max(0.8, snowBank[bi] * 0.14);
        }
      }
      if (pushedAmount > 2.5) {
        for (let s = 0; s < Math.min(4, Math.ceil(pushedAmount / 10)); s++) {
          spawnPlowSpray(bladeX, height - 6 - Math.random() * 8, truck.dir);
        }
      }

      // Draw the cute small snow-cleaning truck!
      const baseY = height - 2;
      ctx.save();
      ctx.translate(truck.x, baseY);
      if (truck.dir === -1) ctx.scale(-1, 1);

      // Headlight beam (glows magically in dark mode!)
      if (darkTheme) {
        const beamGrad = ctx.createLinearGradient(44, -22, 138, -8);
        beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
        beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(42, -23);
        ctx.lineTo(138, -40);
        ctx.lineTo(138, -1);
        ctx.lineTo(42, -13);
        ctx.closePath();
        ctx.fill();
      }

      // Exhaust puffs
      truck.exhaustTimer++;
      if (truck.exhaustTimer % 10 === 0) {
        spawnPlowSpray(truck.x - 42 * truck.dir, height - 30, -truck.dir * 0.25);
      }

      // Rear cargo bed (festive deep teal/slate with gold stripe)
      ctx.fillStyle = '#0F766E';
      roundRect(ctx, -40, -30, 44, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-38, -21, 40, 3);

      // Snow mound carried inside the truck bed
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-36, -30);
      ctx.quadraticCurveTo(-24, -40, -14, -34);
      ctx.quadraticCurveTo(-6, -42, 0, -30);
      ctx.closePath();
      ctx.fill();

      // Chassis bar
      ctx.fillStyle = '#1E293B';
      roundRect(ctx, -42, -12, 82, 6, 2);
      ctx.fill();

      // Truck Cab (bright cheerful Christmas red!)
      ctx.fillStyle = '#DC2626';
      roundRect(ctx, 4, -35, 34, 24, 5);
      ctx.fill();
      // Hood nose
      roundRect(ctx, 26, -24, 15, 13, 3);
      ctx.fill();

      // Cab windshield
      ctx.fillStyle = darkTheme ? '#FEF08A' : '#BAE6FD';
      roundRect(ctx, 18, -31, 16, 12, 3);
      ctx.fill();
      // Little driver silhouette
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(24, -24, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Flashing amber roof beacon light
      const beaconOn = Math.sin(time * 0.018) > 0;
      ctx.fillStyle = '#334155';
      ctx.fillRect(12, -39, 8, 4);
      ctx.fillStyle = beaconOn ? '#FDE047' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(16, -40, 3.8, 0, Math.PI * 2);
      ctx.fill();
      if (beaconOn) {
        ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
        ctx.beginPath();
        ctx.arc(16, -40, 10, 0, Math.PI * 2);
        ctx.fill();
      }

      // Little festive Christmas wreath on grille
      ctx.strokeStyle = '#16A34A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(41, -18, 3.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(41, -21, 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Front Curved Snowplow Blade (yellow & steel)
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, -10);
      ctx.lineTo(50, -10);
      ctx.stroke();

      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(48, -24);
      ctx.quadraticCurveTo(60, -12, 56, -1);
      ctx.lineTo(46, -1);
      ctx.quadraticCurveTo(50, -12, 43, -22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Snow mound being pushed in front of blade
      if (pushedAmount > 1) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(58, -5, Math.min(10, 4 + pushedAmount * 0.14), 0, Math.PI * 2);
        ctx.fill();
      }

      // Wheels
      drawWheel(ctx, -26, -7, 7.5, truck.wheelAngle);
      drawWheel(ctx, 22, -7, 7.5, truck.wheelAngle);

      ctx.restore();

      // Finish pass & reverse direction for next time
      if ((truck.dir === 1 && truck.x > width + 140) || (truck.dir === -1 && truck.x < -140)) {
        truck.active = false;
        truck.dir *= -1;
        truck.cooldown = 680; // Wait ~11s before next pass so snow builds up nicely again
      }
    }

    function drawWheel(c, x, y, r, angle) {
      c.save();
      c.translate(x, y);
      c.fillStyle = '#0F172A';
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#CBD5E1';
      c.beginPath();
      c.arc(0, 0, r * 0.48, 0, Math.PI * 2);
      c.fill();
      c.rotate(angle);
      c.strokeStyle = '#475569';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-r * 0.42, 0);
      c.lineTo(r * 0.42, 0);
      c.moveTo(0, -r * 0.42);
      c.lineTo(0, r * 0.42);
      c.stroke();
      c.restore();
    }

    function roundRect(c, x, y, w, h, r) {
      c.beginPath();
      c.moveTo(x + r, y);
      c.lineTo(x + w - r, y);
      c.quadraticCurveTo(x + w, y, x + w, y + r);
      c.lineTo(x + w, y + h - r);
      c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      c.lineTo(x + r, y + h);
      c.quadraticCurveTo(x, y + h, x, y + h - r);
      c.lineTo(x, y + r);
      c.quadraticCurveTo(x, y, x + r, y);
      c.closePath();
    }

    function tick(time) {
      ctx.clearRect(0, 0, width, height);
      if (!isSnowActive) {
        rafId = null;
        return;
      }

      const darkTheme = getResolvedTheme() === 'dark';
      syncThemeButtons(darkTheme ? 'dark' : 'light');

      // Periodically re-scan for dynamic cards
      cardScanTick++;
      if (cardScanTick % 90 === 0) {
        scanCards();
      }
      if (cardScanTick % 4 === 0) {
        diffuseSnowBank();
      }

      // 1. Card top snow caps (underneath falling flakes)
      drawCardSnowCaps(darkTheme);

      // 2. Ambient falling snowflakes (accumulate in bottom bank!)
      for (let i = 0; i < ambientFlakes.length; i++) {
        const f = ambientFlakes[i];
        f.swayPhase += f.swaySpeed;
        f.x += f.vx + Math.sin(f.swayPhase) * f.swayAmp;
        f.y += f.vy;
        f.spin += f.spinSpeed;

        const bankY = height - getBankHeightAt(f.x);
        if (f.y >= bankY) {
          addSnowToBank(f.x, 0.42 + f.r * 0.14);
          f.y = -12;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        drawSnowflake(f, f.alpha, darkTheme);
      }

      // 3. Falling card-snow clumps & mouse snow (accumulate at bottom!)
      for (let i = fallingParticles.length - 1; i >= 0; i--) {
        const p = fallingParticles[i];
        p.life++;
        p.vy = Math.min(8.5, p.vy + p.gravity);
        p.vx *= 0.99;
        p.x += p.vx + (p.fromCard ? Math.sin(p.life * 0.18) * 0.45 : 0);
        p.y += p.vy;

        const bankY = height - getBankHeightAt(p.x);
        if (p.y >= bankY) {
          addSnowToBank(p.x, p.fromCard ? 1.15 : 0.35);
          fallingParticles.splice(i, 1);
          continue;
        }
        if (p.life > 420 || p.x < -30 || p.x > width + 30) {
          fallingParticles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = darkTheme
          ? `rgba(255, 255, 255, ${p.alpha})`
          : `rgba(255, 255, 255, 0.96)`;
        ctx.fill();
        if (!darkTheme) {
          ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Bottom accumulated snowbank
      drawSnowBank(darkTheme);

      // 5. Snowplow spray particles
      for (let i = sprayParticles.length - 1; i >= 0; i--) {
        const sp = sprayParticles[i];
        sp.life++;
        if (sp.life >= sp.maxLife) {
          sprayParticles.splice(i, 1);
          continue;
        }
        sp.vy += sp.gravity;
        sp.x += sp.vx;
        sp.y += sp.vy;
        const fade = 1 - sp.life / sp.maxLife;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * fade, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${sp.alpha * fade})`;
        ctx.fill();
      }

      // 6. Small cute snow-cleaning truck driving & plowing bottom snow
      updateAndDrawTruck(darkTheme, time || 0);

      rafId = requestAnimationFrame(tick);
    }

    function updateSnowControlUI() {
      if (toggleLabel) {
        toggleLabel.textContent = isSnowActive ? 'Pause snow' : 'Play snow';
      }
      syncThemeButtons(getResolvedTheme());
    }

    function setSnowActive(active) {
      isSnowActive = active;
      updateSnowControlUI();
      if (isSnowActive && !rafId) {
        rafId = requestAnimationFrame(tick);
      } else if (!isSnowActive) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        fallingParticles.length = 0;
        sprayParticles.length = 0;
        ctx.clearRect(0, 0, width, height);
      }
    }

    let lastMouseX = null;
    let lastMouseY = null;
    window.addEventListener('pointermove', (e) => {
      if (!isSnowActive) return;
      const dx = lastMouseX === null ? 0 : e.clientX - lastMouseX;
      const dy = lastMouseY === null ? 0 : e.clientY - lastMouseY;

      // Always try to clean card tops near cursor!
      cleanCardSnowAtPointer(e.clientX, e.clientY, dx);

      if (lastMouseX === null || dx * dx + dy * dy >= 280) {
        spawnMouseFlake(e.clientX, e.clientY, dx, dy);
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
      }
    }, { passive: true });

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        setSnowActive(!isSnowActive);
      });
    }

    reducedMotionQuery.addEventListener('change', (e) => {
      setSnowActive(!e.matches);
    });

    window.addEventListener('resize', resizeCanvas, { passive: true });
    resizeCanvas();
    updateSnowControlUI();
    if (isSnowActive) {
      rafId = requestAnimationFrame(tick);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
