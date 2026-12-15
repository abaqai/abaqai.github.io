// Purple constellation behind the page: drifting dots that link up when close
// and lean toward the cursor. Stays still for people who ask for reduced motion.
(function () {
  const canvas = document.getElementById("constellation");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const LINK = 130;
  const mouse = { x: -9999, y: -9999 };
  let w, h, dots = [];

  function size() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(110, (w * h) / 14000));
    dots = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1 + Math.random() * 1.8,
      hue: 260 + Math.random() * 40,
    }));
  }

  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      const dx = mouse.x - d.x, dy = mouse.y - d.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 180) {
        d.vx += (dx / dist) * 0.012;
        d.vy += (dy / dist) * 0.012;
      }
      d.vx *= 0.99;
      d.vy *= 0.99;
      const speed = Math.hypot(d.vx, d.vy);
      if (speed < 0.12) { d.vx += (Math.random() - 0.5) * 0.05; d.vy += (Math.random() - 0.5) * 0.05; }
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
    }
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const a = dots[i], b = dots[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < LINK) {
          ctx.strokeStyle = `hsla(${(a.hue + b.hue) / 2}, 85%, 68%, ${0.35 * (1 - dist / LINK)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    for (const d of dots) {
      const pulse = 0.6 + 0.4 * Math.sin(t / 900 + d.hue);
      ctx.fillStyle = `hsla(${d.hue}, 90%, 70%, ${0.55 + 0.45 * pulse})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * (0.9 + 0.3 * pulse), 0, Math.PI * 2);
      ctx.fill();
    }
    if (!still) requestAnimationFrame(frame);
  }

  window.addEventListener("resize", size);
  window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  size();
  requestAnimationFrame(frame);
})();
