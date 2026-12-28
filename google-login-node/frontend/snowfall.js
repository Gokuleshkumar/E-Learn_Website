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
      /* Auth pages (.glass-container: login.html, signup.html) â€” cohesive dark glass card & NO placeholder/floating-label overlap! */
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

    // Non-home pages are strictly Dark Mode only â€” remove any floating Light/Dark toggle button.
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

    // ================= LIGHT SNOWFALL + REALISTIC INTERACTIVE CARD SNOW =================
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotionQuery.matches) return;

    let canvas = document.getElementById('snow-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'snow-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const flakes = [];
    const puffParticles = [];
    const MAX_PUFFS = 220;
    const cardStateMap = new WeakMap();
    let trackedCards = [];
    let scanTick = 0;
    let frameTime = 0;
    const COL_W = 9;
    const MAX_DRIFT_PX = 14.5;

    const CARD_SELECTOR = [
      '.course-card',
      '.career-card',
      '.module-card',
      '.job-row',
      '.month-module-card',
      '.info-card',
      '.benefit-card',
      '.stat-card',
      '#special-tracks article',
      '#infiniteFeedGrid article',
      '#demand .rounded-2xl'
    ].join(',');

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = Math.min(46, Math.max(22, Math.floor(width / 34)));
      while (flakes.length < target) {
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.0 + Math.random() * 1.9,
          vy: 0.45 + Math.random() * 0.85,
          vx: (Math.random() - 0.5) * 0.28,
          phase: Math.random() * Math.PI * 2,
          sway: 0.18 + Math.random() * 0.35,
          swaySpeed: 0.012 + Math.random() * 0.016,
          alpha: 0.38 + Math.random() * 0.38
        });
      }
      if (flakes.length > target) flakes.length = target;
      scanCards();
    }

    function getStickyLimit() {
      let limit = 0;
      const header = document.querySelector('header, nav.sticky');
      if (header) {
        const hr = header.getBoundingClientRect();
        if (hr.bottom > 0 && hr.top <= 4) limit = Math.max(limit, hr.bottom);
      }
      const strip = document.querySelector('.sticky.z-40');
      if (strip) {
        const sr = strip.getBoundingClientRect();
        if (sr.bottom > 0 && sr.top <= limit + 8) limit = Math.max(limit, sr.bottom);
      }
      return limit + 6;
    }

    function createCardState(w) {
      const count = Math.max(12, Math.ceil(w / COL_W));
      const seed = Math.random() * 20;
      const target = new Float32Array(count);
      const cols = new Float32Array(count);
      // Generate unique pillowy natural target profile for each card
      for (let c = 0; c < count; c++) {
        const t = c / (count - 1);
        const cornerTaper = Math.sin(Math.min(1, t / 0.11) * Math.PI * 0.5) *
                            Math.sin(Math.min(1, (1 - t) / 0.11) * Math.PI * 0.5);
        const drift =
          0.62 +
          0.24 * Math.sin(t * Math.PI * 2.2 + seed) +
          0.14 * Math.sin(t * Math.PI * 5.7 + seed * 1.9);
        target[c] = Math.max(0.22, Math.min(1.18, drift)) * Math.pow(cornerTaper, 0.72);
        // Start with a light dusting so cards quickly look snowy & alive
        cols[c] = target[c] * (0.04 + Math.random() * 0.04);
      }
      return {
        cols,
        target,
        lastW: w,
        seed,
        sparkles: Array.from({ length: 4 }, () => ({
          t: 0.1 + Math.random() * 0.8,
          phase: Math.random() * Math.PI * 2,
          speed: 0.04 + Math.random() * 0.05
        })),
        beads: Array.from({ length: 5 }, () => ({
          t: 0.12 + Math.random() * 0.76,
          w: 4 + Math.random() * 5,
          h: 2.2 + Math.random() * 3.2
        }))
      };
    }

    function scanCards() {
      const nodes = document.querySelectorAll(CARD_SELECTOR);
      const list = [];
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (el.closest('header, nav, footer, .glass-container, #agsFloatingControls')) continue;
        const st = window.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 150 || r.height < 64) continue;
        list.push(el);
        if (!cardStateMap.has(el)) {
          cardStateMap.set(el, createCardState(r.width));
        }
      }
      trackedCards = list;
    }

    function ensureCols(el, w) {
      let state = cardStateMap.get(el);
      if (!state || Math.abs(state.lastW - w) > 22) {
        const fresh = createCardState(w);
        if (state && state.cols.length > 0) {
          for (let c = 0; c < fresh.cols.length; c++) {
            const oldIdx = Math.min(state.cols.length - 1, Math.floor((c / fresh.cols.length) * state.cols.length));
            fresh.cols[c] = state.cols[oldIdx];
          }
        }
        state = fresh;
        cardStateMap.set(el, state);
      }
      return state;
    }

    function spawnPuff(x, y, vx, vy, big) {
      if (puffParticles.length >= MAX_PUFFS) puffParticles.shift();
      puffParticles.push({
        x,
        y,
        r: big ? (2.2 + Math.random() * 2.8) : (1.1 + Math.random() * 1.9),
        vx,
        vy,
        alpha: big ? (0.78 + Math.random() * 0.2) : (0.65 + Math.random() * 0.3),
        decay: big ? 0.011 : 0.015,
        spin: Math.random() * Math.PI * 2,
        wobble: (Math.random() - 0.5) * 0.14,
        sparkle: !big && Math.random() > 0.55
      });
    }

    function interactSnow(px, py, dx, dy, isBurst) {
      const radius = isBurst ? 56 : 38;
      const limit = getStickyLimit();
      const pushDir = dx === 0 ? (Math.random() > 0.5 ? 1 : -1) : Math.sign(dx);

      for (let i = 0; i < trackedCards.length; i++) {
        const el = trackedCards[i];
        if (!el.isConnected) continue;
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > height || r.top < limit) continue;
        if (py < r.top - 28 || py > r.top + 36 || px < r.left - 18 || px > r.right + 18) continue;

        const state = ensureCols(el, r.width);
        const cols = state.cols;
        const colW = r.width / cols.length;
        const speed = Math.min(24, Math.hypot(dx, dy));

        for (let c = 0; c < cols.length; c++) {
          const cx = r.left + (c + 0.5) * colW;
          const dist = Math.abs(cx - px);
          if (dist < radius && cols[c] > 0.03) {
            const falloff = 1 - dist / radius;
            const carveRatio = isBurst ? (0.78 + 0.22 * falloff) : (0.36 + 0.52 * falloff + speed * 0.012);
            const removed = Math.min(cols[c], cols[c] * Math.min(1, carveRatio));
            cols[c] = Math.max(0, cols[c] - removed);

            // Push a realistic mini snow-ridge sideways ahead of swipe direction!
            if (!isBurst && removed > 0.08) {
              const targetIdx = c + pushDir * (2 + Math.floor(falloff * 2));
              if (targetIdx >= 0 && targetIdx < cols.length) {
                cols[targetIdx] = Math.min(1.38, cols[targetIdx] + removed * 0.26);
              }
            }

            // Kick up fluffy tumbling puffs & sparkles
            const burstCount = isBurst ? 3 : (removed > 0.14 ? 2 : 1);
            for (let b = 0; b < burstCount; b++) {
              if (Math.random() > (isBurst ? 0.88 : 0.72)) continue;
              const spreadX = isBurst
                ? (Math.random() - 0.5) * 4.8
                : Math.max(-4.5, Math.min(4.5, dx * 0.16)) + (Math.random() - 0.5) * 1.9;
              const liftY = isBurst
                ? -(1.8 + Math.random() * 2.8)
                : -(0.7 + Math.random() * 1.9) + Math.min(0.6, dy * 0.05);
              spawnPuff(
                cx + (Math.random() - 0.5) * 8,
                r.top - Math.random() * 4,
                spreadX,
                liftY,
                Math.random() > 0.45
              );
            }
          }
        }
      }
    }

    function depositFlakeOnCard(f) {
      const limit = getStickyLimit();
      for (let i = 0; i < trackedCards.length; i++) {
        const el = trackedCards[i];
        if (!el.isConnected) continue;
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > height || r.top < limit) continue;
        if (f.x >= r.left + 4 && f.x <= r.right - 4 && f.y >= r.top - 9 && f.y <= r.top + 3) {
          const state = ensureCols(el, r.width);
          const idx = Math.max(0, Math.min(state.cols.length - 1, Math.floor(((f.x - r.left) / r.width) * state.cols.length)));
          if (state.cols[idx] < state.target[idx] * 1.15) {
            state.cols[idx] = Math.min(1.38, state.cols[idx] + 0.09);
            if (idx > 0) state.cols[idx - 1] = Math.min(1.38, state.cols[idx - 1] + 0.045);
            if (idx < state.cols.length - 1) state.cols[idx + 1] = Math.min(1.38, state.cols[idx + 1] + 0.045);
          }
          // Tiny landing sparkle
          if (Math.random() < 0.35) {
            spawnPuff(f.x, r.top - 2, (Math.random() - 0.5) * 0.8, -(0.4 + Math.random() * 0.7), false);
          }
          // Respawn flake above viewport
          f.y = -10 - Math.random() * 40;
          f.x = Math.random() * width;
          return true;
        }
      }
      return false;
    }

    function drawCardSnow(darkTheme) {
      const limit = getStickyLimit();
      for (let i = 0; i < trackedCards.length; i++) {
        const el = trackedCards[i];
        if (!el.isConnected) continue;
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > height || r.width < 120 || r.top < limit) continue;

        const state = ensureCols(el, r.width);
        const cols = state.cols;
        const target = state.target;
        const colW = r.width / cols.length;

        // Fast, organic snow accumulation (~12x faster than before)
        for (let c = 0; c < cols.length; c++) {
          if (cols[c] < target[c]) {
            const wave = 0.72 + 0.28 * Math.sin(c * 0.55 + state.seed);
            cols[c] = Math.min(target[c], cols[c] + 0.0032 * wave);
          } else if (cols[c] > target[c] * 1.05) {
            // Very gently settle exaggerated swept mounds
            cols[c] -= 0.00018;
          }
        }

        // Light smoothing/slumping pass so carved trenches & piles look like real powder
        for (let c = 1; c < cols.length - 1; c++) {
          const avg = (cols[c - 1] + cols[c + 1]) * 0.5;
          if (Math.abs(cols[c] - avg) > 0.26) {
            cols[c] += (avg - cols[c]) * 0.04;
          }
        }

        // Draw smooth pillowy Bezier segments
        let segStart = -1;
        for (let c = 0; c <= cols.length; c++) {
          const v = c < cols.length ? cols[c] : 0;
          if (v > 0.05 && segStart === -1) {
            segStart = c;
          } else if (v <= 0.05 && segStart !== -1) {
            const baseY = r.top + 2.5;
            const pts = [];
            for (let k = segStart; k < c; k++) {
              const cx = r.left + (k + 0.5) * colW;
              const h = Math.max(1.2, cols[k] * MAX_DRIFT_PX);
              pts.push({ x: cx, y: baseY - h, h });
            }
            const startX = r.left + segStart * colW;
            const endX = r.left + c * colW;
            let maxH = 0;
            for (let p = 0; p < pts.length; p++) if (pts[p].h > maxH) maxH = pts[p].h;

            ctx.save();
            // Soft shadow under the snow resting on the card top edge
            ctx.beginPath();
            ctx.moveTo(startX, baseY + 2.2);
            ctx.lineTo(pts[0].x, pts[0].y + 1.5);
            for (let p = 0; p < pts.length - 1; p++) {
              const mx = (pts[p].x + pts[p + 1].x) * 0.5;
              const my = (pts[p].y + pts[p + 1].y) * 0.5 + 1.5;
              ctx.quadraticCurveTo(pts[p].x, pts[p].y + 1.5, mx, my);
            }
            ctx.lineTo(endX, baseY + 2.2);
            ctx.closePath();
            ctx.fillStyle = darkTheme ? 'rgba(15, 23, 42, 0.38)' : 'rgba(71, 85, 105, 0.16)';
            ctx.fill();

            // Main fluffy snow body path (smooth quadratic curves)
            ctx.beginPath();
            ctx.moveTo(startX, baseY + 1.5);
            // Slight rounded left lip
            ctx.quadraticCurveTo(startX, pts[0].y + 2, pts[0].x, pts[0].y);
            for (let p = 0; p < pts.length - 1; p++) {
              const mx = (pts[p].x + pts[p + 1].x) * 0.5;
              const my = (pts[p].y + pts[p + 1].y) * 0.5;
              ctx.quadraticCurveTo(pts[p].x, pts[p].y, mx, my);
            }
            const lastPt = pts[pts.length - 1];
            ctx.quadraticCurveTo(lastPt.x, lastPt.y, endX, baseY + 1.5);
            // Softly scalloped bottom overhang lip draping slightly over the card edge
            const segW = endX - startX;
            if (segW > 36 && maxH > 5) {
              const scallops = Math.min(8, Math.max(2, Math.floor(segW / 44)));
              for (let s = scallops - 1; s >= 0; s--) {
                const x1 = startX + (s / scallops) * segW;
                const x2 = startX + ((s + 1) / scallops) * segW;
                const mx = (x1 + x2) * 0.5;
                const droop = 1.6 + (Math.sin(s * 2.1 + state.seed) * 0.5 + 0.5) * 2.2;
                ctx.quadraticCurveTo(mx, baseY + droop, x1, baseY + 1.2);
              }
            } else {
              ctx.lineTo(startX, baseY + 1.5);
            }
            ctx.closePath();

            // Vertical icy-to-bright gradient for real 3D snow depth
            const grad = ctx.createLinearGradient(0, baseY - maxH, 0, baseY + 3);
            if (darkTheme) {
              grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
              grad.addColorStop(0.55, 'rgba(241, 245, 249, 0.95)');
              grad.addColorStop(1, 'rgba(186, 210, 245, 0.88)');
            } else {
              grad.addColorStop(0, 'rgba(255, 255, 255, 0.99)');
              grad.addColorStop(0.6, 'rgba(241, 245, 249, 0.96)');
              grad.addColorStop(1, 'rgba(203, 213, 225, 0.92)');
            }
            ctx.fillStyle = grad;
            ctx.fill();

            // Subtle frost shadow rim on bottom & crisp sunlit highlight on top
            ctx.strokeStyle = darkTheme ? 'rgba(148, 163, 184, 0.25)' : 'rgba(100, 116, 139, 0.26)';
            ctx.lineWidth = 0.7;
            ctx.stroke();

            // Crisp bright crest glint
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y + 0.8);
            for (let p = 0; p < pts.length - 1; p++) {
              const mx = (pts[p].x + pts[p + 1].x) * 0.5;
              const my = (pts[p].y + pts[p + 1].y) * 0.5 + 0.8;
              ctx.quadraticCurveTo(pts[p].x, pts[p].y + 0.8, mx, my);
            }
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.lineWidth = 1.25;
            ctx.stroke();

            // Subtle twinkling ice sparkles on thicker mounds
            for (let sp = 0; sp < state.sparkles.length; sp++) {
              const sk = state.sparkles[sp];
              const colIdx = Math.floor(sk.t * (cols.length - 1));
              if (colIdx < segStart || colIdx >= c || cols[colIdx] < 0.35) continue;
              const glow = Math.sin(frameTime * sk.speed + sk.phase);
              if (glow > 0.65) {
                const sx = r.left + sk.t * r.width;
                const sy = baseY - cols[colIdx] * MAX_DRIFT_PX * 0.7;
                const size = (glow - 0.65) * 6.5;
                ctx.fillStyle = `rgba(255, 255, 255, ${(glow - 0.65) * 2.6})`;
                ctx.beginPath();
                ctx.moveTo(sx, sy - size);
                ctx.lineTo(sx + size * 0.32, sy);
                ctx.lineTo(sx, sy + size);
                ctx.lineTo(sx - size * 0.32, sy);
                ctx.closePath();
                ctx.fill();
              }
            }

            ctx.restore();
            segStart = -1;
          }
        }
      }
    }

    function tick() {
      frameTime++;
      ctx.clearRect(0, 0, width, height);
      const darkTheme = getResolvedTheme() === 'dark';

      scanTick++;
      if (scanTick % 75 === 0) scanCards();

      drawCardSnow(darkTheme);

      // Gentle ambient snowfall (flakes actually land on card snowdrifts!)
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += f.swaySpeed;
        f.x += f.vx + Math.sin(f.phase) * f.sway;
        f.y += f.vy;

        if (f.y > 40 && f.y < height && depositFlakeOnCard(f)) continue;

        if (f.y > height + 8) { f.y = -8; f.x = Math.random() * width; }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        if (!darkTheme) {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r + 0.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(99, 102, 241, ${f.alpha * 0.22})`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = darkTheme
          ? `rgba(255, 255, 255, ${f.alpha})`
          : `rgba(255, 255, 255, ${Math.min(0.95, f.alpha + 0.22)})`;
        ctx.fill();
      }

      // Interactive swept/burst snow puffs & sparkling powder
      for (let i = puffParticles.length - 1; i >= 0; i--) {
        const p = puffParticles[i];
        p.spin += p.wobble;
        p.vx *= 0.975;
        p.vx += Math.sin(p.spin) * 0.04;
        p.vy = Math.min(4.8, p.vy + 0.085);
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        if (p.y > height + 16 || p.alpha <= 0) {
          puffParticles.splice(i, 1);
          continue;
        }
        ctx.save();
        if (p.sparkle) {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.spin);
          ctx.fillStyle = darkTheme
            ? `rgba(224, 242, 254, ${p.alpha})`
            : `rgba(148, 163, 184, ${p.alpha * 0.8})`;
          ctx.beginPath();
          ctx.moveTo(0, -p.r * 1.4);
          ctx.lineTo(p.r * 0.55, 0);
          ctx.lineTo(0, p.r * 1.4);
          ctx.lineTo(-p.r * 0.55, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = darkTheme
            ? `rgba(255, 255, 255, ${p.alpha})`
            : `rgba(241, 245, 249, ${Math.min(0.95, p.alpha + 0.1)})`;
          ctx.fill();
          if (!darkTheme) {
            ctx.strokeStyle = `rgba(148, 163, 184, ${p.alpha * 0.35})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      requestAnimationFrame(tick);
    }

    let lastX = null;
    let lastY = null;
    window.addEventListener('pointermove', (e) => {
      const dx = lastX === null ? 0 : e.clientX - lastX;
      const dy = lastY === null ? 0 : e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      interactSnow(e.clientX, e.clientY, dx, dy, false);
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
      interactSnow(e.clientX, e.clientY, 0, -4, true);
    }, { passive: true });

    window.addEventListener('resize', resize, { passive: true });
    resize();
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
