(function initAgsSnowfall() {
  if (window.__agsSnowfallInitialized) return;
  window.__agsSnowfallInitialized = true;

  function mount() {
    if (!document.body) return;

    // Inject self-contained styles so snowfall works identically on pages with or without Tailwind CSS
    if (!document.getElementById('ags-snow-style')) {
      const style = document.createElement('style');
      style.id = 'ags-snow-style';
      style.textContent = [
        '#snow-canvas {',
        '  position: fixed;',
        '  inset: 0;',
        '  width: 100%;',
        '  height: 100%;',
        '  pointer-events: none;',
        '  z-index: 9999;',
        '}',
        '#snowToggleBtn {',
        '  position: fixed;',
        '  bottom: 24px;',
        '  left: 24px;',
        '  z-index: 9998;',
        '  display: inline-flex;',
        '  align-items: center;',
        '  gap: 7px;',
        '  padding: 7px 14px;',
        '  border-radius: 9999px;',
        '  border: 1px solid rgba(148, 163, 184, 0.4);',
        '  background: rgba(255, 255, 255, 0.88);',
        '  color: #141417;',
        '  font-family: Inter, system-ui, -apple-system, sans-serif;',
        '  font-size: 12px;',
        '  font-weight: 600;',
        '  line-height: 1;',
        '  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.14);',
        '  -webkit-backdrop-filter: blur(8px);',
        '  backdrop-filter: blur(8px);',
        '  cursor: pointer;',
        '  transition: border-color 0.2s ease, transform 0.2s ease, background-color 0.2s ease, color 0.2s ease;',
        '}',
        '#snowToggleBtn:hover {',
        '  border-color: #7C3AED;',
        '  transform: translateY(-1px);',
        '}',
        '#snowToggleBtn.is-dark {',
        '  background: rgba(20, 20, 29, 0.88);',
        '  color: #F4F4F8;',
        '  border-color: rgba(139, 92, 246, 0.45);',
        '}'
      ].join('\n');
      document.head.appendChild(style);
    }

    let canvas = document.getElementById('snow-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'snow-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let toggleBtn = document.getElementById('snowToggleBtn');
    let toggleLabel = document.getElementById('snowToggleLabel');
    if (!toggleBtn) {
      toggleBtn = document.createElement('button');
      toggleBtn.id = 'snowToggleBtn';
      toggleBtn.type = 'button';
      const iconSpan = document.createElement('span');
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.innerHTML = '&#10052;';
      toggleLabel = document.createElement('span');
      toggleLabel.id = 'snowToggleLabel';
      toggleLabel.textContent = 'Pause snow';
      toggleBtn.appendChild(iconSpan);
      toggleBtn.appendChild(toggleLabel);
      document.body.appendChild(toggleBtn);
    } else if (!toggleLabel) {
      toggleLabel = toggleBtn;
    }

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let isSnowActive = !reducedMotionQuery.matches;
    let rafId = null;

    const ambientFlakes = [];
    const mouseFlakes = [];
    const MAX_MOUSE_FLAKES = 160;

    function detectDarkTheme() {
      if (typeof window.__agsIsDarkTheme === 'function') {
        return window.__agsIsDarkTheme();
      }
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) {
        const content = (meta.getAttribute('content') || '').trim().toLowerCase();
        if (content === 'dark') return true;
        if (content === 'light') return false;
      }
      const bg = window.getComputedStyle(document.body).backgroundColor;
      const match = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (match) {
        const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
        if (alpha > 0.2) {
          const r = parseInt(match[1], 10);
          const g = parseInt(match[2], 10);
          const b = parseInt(match[3], 10);
          const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          return luminance < 0.45;
        }
      }
      return false;
    }

    function syncToggleThemeClass() {
      if (!toggleBtn) return;
      toggleBtn.classList.toggle('is-dark', detectDarkTheme());
    }

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncAmbientFlakeCount();
    }

    function createAmbientFlake(startTop) {
      return {
        x: Math.random() * width,
        y: startTop ? -Math.random() * 40 : Math.random() * height,
        r: 1.5 + Math.random() * 3.1,
        vy: 0.65 + Math.random() * 1.35,
        vx: (Math.random() - 0.5) * 0.35,
        swayAmp: 0.25 + Math.random() * 0.55,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.02,
        alpha: 0.45 + Math.random() * 0.5,
        isCrystal: Math.random() < 0.22,
        spin: Math.random() * Math.PI,
        spinSpeed: (Math.random() - 0.5) * 0.025
      };
    }

    function syncAmbientFlakeCount() {
      const targetCount = Math.min(85, Math.max(36, Math.floor(width / 18)));
      while (ambientFlakes.length < targetCount) {
        ambientFlakes.push(createAmbientFlake(false));
      }
      if (ambientFlakes.length > targetCount) {
        ambientFlakes.length = targetCount;
      }
    }

    function spawnMouseSnow(x, y, dx, dy) {
      if (!isSnowActive) return;
      const burst = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < burst; i++) {
        if (mouseFlakes.length >= MAX_MOUSE_FLAKES) {
          mouseFlakes.shift();
        }
        const angle = Math.random() * Math.PI * 2;
        const spread = 4 + Math.random() * 12;
        mouseFlakes.push({
          x: x + Math.cos(angle) * spread,
          y: y + Math.sin(angle) * spread,
          r: 1.6 + Math.random() * 3.0,
          vx: (dx * 0.06) + (Math.random() - 0.5) * 1.3,
          vy: Math.max(0.4, (dy * 0.04) + 0.6 + Math.random() * 1.4),
          alpha: 0.7 + Math.random() * 0.3,
          life: 0,
          maxLife: 75 + Math.floor(Math.random() * 45),
          isCrystal: Math.random() < 0.3,
          spin: Math.random() * Math.PI,
          spinSpeed: (Math.random() - 0.5) * 0.05
        });
      }
    }

    function drawSnowflake(flake, opacity, darkTheme) {
      ctx.save();
      ctx.translate(flake.x, flake.y);

      if (darkTheme) {
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.strokeStyle = `rgba(219, 234, 254, ${opacity * 0.9})`;
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, opacity + 0.15)})`;
        ctx.strokeStyle = `rgba(99, 102, 241, ${opacity * 0.65})`;
      }

      if (flake.isCrystal && flake.r >= 2.6) {
        ctx.rotate(flake.spin);
        const arm = flake.r * 1.45;
        ctx.lineWidth = darkTheme ? 1.1 : 1.35;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI) / 3;
          const cx = Math.cos(a) * arm;
          const cy = Math.sin(a) * arm;
          ctx.moveTo(-cx, -cy);
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, flake.r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        if (!darkTheme) {
          ctx.beginPath();
          ctx.arc(0, 0, flake.r + 0.9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(129, 140, 248, ${opacity * 0.42})`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(0, 0, flake.r, 0, Math.PI * 2);
        ctx.fillStyle = darkTheme
          ? `rgba(255, 255, 255, ${opacity})`
          : `rgba(255, 255, 255, ${Math.min(1, opacity + 0.2)})`;
        ctx.fill();
      }

      ctx.restore();
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      if (!isSnowActive) {
        rafId = null;
        return;
      }

      const darkTheme = detectDarkTheme();
      syncToggleThemeClass();

      for (let i = 0; i < ambientFlakes.length; i++) {
        const f = ambientFlakes[i];
        f.swayPhase += f.swaySpeed;
        f.x += f.vx + Math.sin(f.swayPhase) * f.swayAmp;
        f.y += f.vy;
        f.spin += f.spinSpeed;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        drawSnowflake(f, f.alpha, darkTheme);
      }

      for (let i = mouseFlakes.length - 1; i >= 0; i--) {
        const mf = mouseFlakes[i];
        mf.life++;
        if (mf.life >= mf.maxLife || mf.y > height + 20) {
          mouseFlakes.splice(i, 1);
          continue;
        }

        mf.vx *= 0.985;
        mf.vy = Math.min(2.6, mf.vy + 0.018);
        mf.x += mf.vx + Math.sin(mf.life * 0.12) * 0.35;
        mf.y += mf.vy;
        mf.spin += mf.spinSpeed;

        const fade = 1 - mf.life / mf.maxLife;
        drawSnowflake(mf, mf.alpha * fade, darkTheme);
      }

      rafId = requestAnimationFrame(tick);
    }

    function updateSnowControlUI() {
      if (toggleLabel) {
        toggleLabel.textContent = isSnowActive ? 'Pause snow' : 'Play snow';
      }
      syncToggleThemeClass();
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
        mouseFlakes.length = 0;
        ctx.clearRect(0, 0, width, height);
      }
    }

    let lastMouseX = null;
    let lastMouseY = null;
    window.addEventListener('pointermove', (e) => {
      if (!isSnowActive) return;
      if (lastMouseX === null || lastMouseY === null) {
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        spawnMouseSnow(e.clientX, e.clientY, 0, 0);
        return;
      }
      const dx = e.clientX - lastMouseX;
      const dy = e.clientY - lastMouseY;
      if (dx * dx + dy * dy >= 16) {
        spawnMouseSnow(e.clientX, e.clientY, dx, dy);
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
