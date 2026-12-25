// 3D touches: works from scroll and touch everywhere; phone tilt is an optional extra.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let px = 0, py = 0, sy = 0, t = 0;       // pointer / tilt (-1..1), scroll, time
  const root = document.documentElement.style;
  const paintOrbs = () => {
    const dx = px * 40 + Math.sin(t / 7) * 30, dy = py * 40 - sy / 12 + Math.cos(t / 9) * 24;
    root.setProperty("--ox", dx.toFixed(1) + "px"); root.setProperty("--oy", dy.toFixed(1) + "px");
  };
  setInterval(() => { t += .2; paintOrbs(); }, 200);  // slow drift on its own
  addEventListener("scroll", () => { sy = scrollY; paintOrbs(); coverflow(); }, { passive: true });
  addEventListener("pointermove", (e) => {
    px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; paintOrbs();
  }, { passive: true });

  // card tilt toward the finger or mouse
  function tilt(el, max = 10) {
    if (el.dataset.tilt) return;
    el.dataset.tilt = 1; el.classList.add("tilt");
    if (!el.querySelector(".glare")) el.insertAdjacentHTML("beforeend", '<span class="glare"></span>');
    const move = (x, y) => {
      const r = el.getBoundingClientRect();
      const nx = (x - r.left) / r.width - .5, ny = (y - r.top) / r.height - .5;
      el.classList.add("live");
      el.style.transform = `rotateY(${nx * max * 2}deg) rotateX(${-ny * max * 2}deg) translateZ(14px)`;
      el.style.setProperty("--gx", (nx + .5) * 100 + "%"); el.style.setProperty("--gy", (ny + .5) * 100 + "%");
    };
    const reset = () => { el.classList.remove("live"); el.style.transform = ""; };
    el.addEventListener("pointermove", (e) => move(e.clientX, e.clientY));
    el.addEventListener("pointerdown", (e) => move(e.clientX, e.clientY));
    el.addEventListener("pointerleave", reset);
    el.addEventListener("pointerup", reset);
    el.addEventListener("pointercancel", reset);
  }

  // phones: video row turns like a carousel as you swipe
  const scroller = document.getElementById("featured");
  const isRow = () => scroller && scroller.scrollWidth > scroller.clientWidth + 4;
  function coverflow() {
    if (!scroller) return;
    const vids = scroller.querySelectorAll(".vid");
    if (!isRow()) { vids.forEach((v) => { if (!v.classList.contains("live")) v.style.transform = ""; }); return; }
    const r = scroller.getBoundingClientRect(), mid = r.left + r.width / 2;
    vids.forEach((v) => {
      const b = v.getBoundingClientRect();
      const d = Math.max(-1, Math.min(1, (b.left + b.width / 2 - mid) / (r.width * .6)));
      v.style.transform = `perspective(900px) rotateY(${-d * 38}deg) translateZ(${-Math.abs(d) * 70}px) scale(${1 - Math.abs(d) * .08})`;
    });
  }
  scroller?.addEventListener("scroll", coverflow, { passive: true });
  addEventListener("resize", coverflow);

  // sections rise in with depth as they scroll into view
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12 });

  function wire() {
    const av = document.getElementById("avatar");
    if (av) tilt(av, 12);
    document.querySelectorAll(".link-btn, .icon-btn").forEach((b) => tilt(b, 6));
    if (!isRow()) scroller?.querySelectorAll(".vid").forEach((v) => tilt(v, 9));
    document.querySelectorAll(".featured, #links-bottom, .thanks").forEach((s) => {
      if (!s.classList.contains("rise")) { s.classList.add("rise"); io.observe(s); }
    });
    coverflow();
  }
  // app.js fills the page after loading the data, so wire up as content arrives
  new MutationObserver(wire).observe(document.querySelector("main"), { childList: true, subtree: true });
  wire(); paintOrbs();

  // optional: tilt the whole scene with the phone
  function gyro(e) {
    if (e.gamma == null) return;
    px = Math.max(-1, Math.min(1, e.gamma / 30));
    py = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    paintOrbs();
    const av = document.getElementById("avatar");
    if (av && !av.classList.contains("live")) av.style.transform = `rotateY(${px * 14}deg) rotateX(${-py * 10}deg)`;
  }
  const btn = document.getElementById("tilt-btn");
  const DOE = window.DeviceOrientationEvent;
  if (DOE && typeof DOE.requestPermission === "function") {
    btn.hidden = false;                               // iPhone asks first
    btn.onclick = async () => {
      try { if (await DOE.requestPermission() === "granted") addEventListener("deviceorientation", gyro); } catch {}
      btn.remove();
    };
    setTimeout(() => btn && btn.remove(), 12000);
  } else if (DOE && matchMedia("(pointer: coarse)").matches) {
    addEventListener("deviceorientation", gyro);      // Android: just works
  }
})();
