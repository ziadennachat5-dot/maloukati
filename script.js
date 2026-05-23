/* =============================================
   SCRIPT.JS — Malak: Our Infinity Story
   Ambient canvas + petals + scroll effects
   ============================================= */

(function () {
  'use strict';

  /* ─── Ambient Bokeh Canvas ─── */
  const canvas = document.getElementById('ambient-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles = [];

  const PALETTE = [
    'rgba(196,181,253,',  // lavender
    'rgba(249,168,212,',  // rose
    'rgba(186,230,253,',  // sky
    'rgba(232,121,249,',  // violet
    'rgba(251,191,36,',   // gold
  ];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function randomParticle() {
    const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    return {
      x:     Math.random() * W,
      y:     Math.random() * H,
      r:     Math.random() * 80 + 20,
      alpha: Math.random() * 0.12 + 0.02,
      dx:    (Math.random() - 0.5) * 0.18,
      dy:    (Math.random() - 0.5) * 0.18,
      color,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: Math.random() * 0.008 + 0.003,
    };
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < 28; i++) particles.push(randomParticle());
  }

  function drawParticles() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.pulse += p.pulseSpeed;
      const a = p.alpha + Math.sin(p.pulse) * 0.04;
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      grad.addColorStop(0, p.color + Math.min(a, 0.18) + ')');
      grad.addColorStop(1, p.color + '0)');
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      p.x += p.dx;
      p.y += p.dy;
      if (p.x < -p.r) p.x = W + p.r;
      if (p.x > W + p.r) p.x = -p.r;
      if (p.y < -p.r) p.y = H + p.r;
      if (p.y > H + p.r) p.y = -p.r;
    });
    requestAnimationFrame(drawParticles);
  }

  window.addEventListener('resize', () => { resize(); });
  resize();
  initParticles();
  drawParticles();


  /* ─── Floating Petals ─── */
  const petalsContainer = document.getElementById('petals-container');
  const PETALS = ['🌸', '🌺', '🌷', '✿', '❀', '🌼', '✦', '✧'];
  const PETAL_COUNT = 22;

  function createPetal() {
    const el = document.createElement('span');
    el.className = 'petal';
    el.textContent = PETALS[Math.floor(Math.random() * PETALS.length)];
    const size = Math.random() * 0.8 + 0.7;
    el.style.cssText = `
      left: ${Math.random() * 100}%;
      font-size: ${size}rem;
      animation-duration: ${Math.random() * 12 + 10}s;
      animation-delay: ${Math.random() * 12}s;
      opacity: 0;
    `;
    petalsContainer.appendChild(el);
    el.addEventListener('animationend', () => {
      el.remove();
      createPetal();
    });
  }

  for (let i = 0; i < PETAL_COUNT; i++) createPetal();


  /* ─── Nav scroll effect ─── */
  const nav = document.getElementById('main-nav');
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.style.background = y > 40
      ? 'rgba(13,8,32,0.72)'
      : 'rgba(13,8,32,0.45)';
    lastY = y;
  }, { passive: true });


  /* ─── Intersection Observer: fade-in elements ─── */
  const observables = document.querySelectorAll(
    '.timeline-card, .photo-card, .hero-text, .floral-footer'
  );

  observables.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = (el.classList.contains('timeline-card'))
      ? 'translateX(20px)'
      : 'translateY(20px)';
    el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity  = '1';
        entry.target.style.transform = 'none';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  observables.forEach(el => observer.observe(el));


  /* ─── Photo card: click ripple ─── */
  document.querySelectorAll('.photo-card').forEach(card => {
    card.addEventListener('click', function (e) {
      const ripple = document.createElement('span');
      const rect   = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      ripple.style.cssText = `
        position:absolute;
        left:${x}px; top:${y}px;
        width:10px; height:10px;
        border-radius:50%;
        background:rgba(249,168,212,0.5);
        transform:translate(-50%,-50%) scale(0);
        animation:rippleAnim 0.7s ease-out forwards;
        pointer-events:none;
        z-index:10;
      `;
      card.appendChild(ripple);
      setTimeout(() => ripple.remove(), 750);
    });
  });

  /* Inject ripple keyframe */
  const style = document.createElement('style');
  style.textContent = `
    @keyframes rippleAnim {
      to { transform: translate(-50%,-50%) scale(30); opacity: 0; }
    }
  `;
  document.head.appendChild(style);


  /* ─── Timeline card hover glow trail ─── */
  document.querySelectorAll('.timeline-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width)  * 100;
      const y = ((e.clientY - rect.top)  / rect.height) * 100;
      card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(249,168,212,0.1) 0%, rgba(255,255,255,0.04) 60%)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.background = '';
    });
  });


  /* ─── Smooth nav link scroll ─── */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });


  /* ─── Cursor glow ─── */
  const glow = document.createElement('div');
  glow.style.cssText = `
    position:fixed;
    width:300px; height:300px;
    border-radius:50%;
    pointer-events:none;
    z-index:9999;
    background:radial-gradient(circle, rgba(249,168,212,0.07) 0%, transparent 70%);
    transform:translate(-50%,-50%);
    transition:opacity 0.4s;
    opacity:0;
  `;
  document.body.appendChild(glow);

  document.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
    glow.style.opacity = '1';
  });
  document.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });

})();
