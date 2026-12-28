(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const selector = '.about-item, .chapter, .product-card, .server-panel, .card-tile';
  let observer;
  function register(el) {
    if (!observer || el.dataset.motionSeen) return;
    el.dataset.motionSeen = '1';
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('motion-pending'); observer.observe(el);
  }
  if ('IntersectionObserver' in window && !reduced.matches) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        el.classList.remove('motion-pending'); el.classList.add('motion-reveal');
        el.addEventListener('animationend', () => el.classList.remove('motion-reveal'), { once: true });
        observer.unobserve(el);
      }
    }, { rootMargin: '0px 0px 30px 0px', threshold: 0.05 });
    document.querySelectorAll(selector).forEach(register);
    new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches(selector)) register(node);
        node.querySelectorAll(selector).forEach(register);
      }
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (reduced.matches) return;
  const canvas = document.createElement('canvas'); canvas.id = 'site-pixels'; canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let width, height, frame = 0, last = 0;
  let particles = [];
  const colors = ['#dba85e', '#718bc2', '#a87b55'];
  function resize() {
    width = innerWidth; height = innerHeight;
    canvas.width = width; canvas.height = height;
    particles = Array.from({ length: Math.min(45, Math.ceil(width / 42)) }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      size: 2 + Math.floor(Math.random() * 3), speed: 0.08 + Math.random() * 0.18,
      color: colors[Math.floor(Math.random() * colors.length)], alpha: 0.12 + Math.random() * 0.22
    }));
  }
  function draw(time) {
    if (document.hidden || reduced.matches) { frame = 0; return; }
    if (time - last >= 32) {
      const delta = last ? Math.min(3, (time - last) / 16.7) : 1;
      last = time; ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.speed * delta;
        if (p.y < -p.size) { p.y = height + p.size; p.x = Math.random() * width; }
        ctx.globalAlpha = p.alpha; ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
    }
    frame = requestAnimationFrame(draw);
  }
  function resume() { if (!frame && !document.hidden && !reduced.matches) { last = 0; frame = requestAnimationFrame(draw); } }
  resize(); resume();
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', resume);
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      cancelAnimationFrame(frame); frame = 0; ctx.clearRect(0, 0, width, height);
      document.querySelectorAll('.motion-pending, .motion-reveal').forEach(el => el.classList.remove('motion-pending', 'motion-reveal'));
      observer?.disconnect();
    } else { resume(); }
  });
})();
