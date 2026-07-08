/* ============================================================
   USeOF Ai — Global interactivity layer
   ============================================================ */
(() => {
  'use strict';

  /* ---------- 1. COSMIC PARTICLE CANVAS ---------- */
  const canvas = document.getElementById('cosmic-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h, raf;
    const COUNT = window.innerWidth < 700 ? 60 : 120;

    function resize() {
      w = canvas.width = window.innerWidth * devicePixelRatio;
      h = canvas.height = window.innerHeight * devicePixelRatio;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
    }

    function spawn() {
      particles = [];
      for (let i = 0; i < COUNT; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: (Math.random() * 1.6 + 0.4) * devicePixelRatio,
          vx: (Math.random() - 0.5) * 0.18 * devicePixelRatio,
          vy: (Math.random() - 0.5) * 0.18 * devicePixelRatio,
          alpha: Math.random() * 0.5 + 0.1,
          pulse: Math.random() * Math.PI * 2,
        });
      }
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      // connections
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.pulse += 0.02;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        const a = p.alpha * (0.6 + 0.4 * Math.sin(p.pulse));
        ctx.beginPath();
        ctx.fillStyle = `rgba(178, 34, 34, ${a})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120 * devicePixelRatio) {
            const op = (1 - dist / (120 * devicePixelRatio)) * 0.12;
            ctx.strokeStyle = `rgba(178, 34, 34, ${op})`;
            ctx.lineWidth = 0.5 * devicePixelRatio;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(tick);
    }

    resize(); spawn(); tick();
    window.addEventListener('resize', () => { cancelAnimationFrame(raf); resize(); spawn(); tick(); });
  }

  /* ---------- 2. NAV: mobile toggle + scroll state + active link ---------- */
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const links = document.querySelector('.nav__links');

  if (toggle && links) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('open');
      links.classList.toggle('open');
    });
    links.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => {
        toggle.classList.remove('open');
        links.classList.remove('open');
      })
    );
  }

  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Active nav highlight based on current file
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === 'index.html' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  /* ---------- 3. SCROLL REVEAL ---------- */
  const reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('revealed');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('revealed'));
  }

  /* ---------- 4. FILTER BARS (learn.html) ---------- */
  document.querySelectorAll('[data-filter-group]').forEach(group => {
    const buttons = group.querySelectorAll('[data-filter]');
    const targetSel = group.getAttribute('data-filter-target');
    const items = document.querySelectorAll(targetSel + ' [data-category]');

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const f = btn.getAttribute('data-filter');
        items.forEach(item => {
          const cat = item.getAttribute('data-category');
          const show = f === 'all' || cat === f;
          item.style.transition = 'opacity 0.35s, transform 0.35s';
          if (show) {
            item.style.display = '';
            requestAnimationFrame(() => {
              item.style.opacity = '1';
              item.style.transform = 'translateY(0)';
            });
          } else {
            item.style.opacity = '0';
            item.style.transform = 'translateY(12px)';
            setTimeout(() => { item.style.display = 'none'; }, 350);
          }
        });
      });
    });
  });

  /* ---------- 5. AUDIENCE TABS (toolkit.html) ---------- */
  document.querySelectorAll('[data-tabs]').forEach(group => {
    const buttons = group.querySelectorAll('[data-tab]');
    const targetSel = group.getAttribute('data-tabs-target');
    const panels = document.querySelectorAll(targetSel + ' [data-panel]');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tab = btn.getAttribute('data-tab');
        panels.forEach(panel => {
          const match = panel.getAttribute('data-panel') === tab;
          panel.style.display = match ? '' : 'none';
        });
      });
    });
  });

  /* ---------- 6. FORM HANDLERS (mock) ---------- */
  document.querySelectorAll('form[data-mock-form]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = form.querySelector('.form-status');
      const btn = form.querySelector('[type="submit"]');
      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'TRANSMITTING…'; }
      setTimeout(() => {
        if (status) {
          status.textContent = '✓ SIGNAL RECEIVED — Your cognitive link has been registered. Awaiting verification on the neural channel.';
          status.classList.add('show', 'success');
        }
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || btn.textContent; }
        form.reset();
      }, 1100);
    });
  });

  /* ---------- 7. RESOURCE DOWNLOAD (mock) ---------- */
  document.querySelectorAll('[data-download]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const name = el.getAttribute('data-download');
      const original = el.textContent;
      el.textContent = '↓ INITIATING…';
      setTimeout(() => {
        el.textContent = '✓ ACQUIRED';
        setTimeout(() => { el.textContent = original; }, 1600);
      }, 900);
    });
  });

  /* ---------- 8. FOOTER YEAR ---------- */
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
})();
