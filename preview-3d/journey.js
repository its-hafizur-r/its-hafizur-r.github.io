// Drives the clouds -> balcony -> water journey from the scroll position.
(() => {
  const body = document.body, gap = document.querySelector(".gap");
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => x * x * (3 - 2 * x);
  let ticking = false;
  function paint() {
    ticking = false;
    const vh = innerHeight, y = scrollY;
    const start = vh * .15, len = gap.offsetHeight + vh * .4;      // whole journey length
    const t = clamp((y - start) / len);
    const p1 = ease(clamp(t / .35));                               // through the clouds
    const p2 = ease(clamp((t - .3) / .45));                        // push out towards the sea
    const p3 = ease(clamp((t - .7) / .25));                        // into the water
    body.style.setProperty("--p1", p1.toFixed(4));
    body.style.setProperty("--p2", p2.toFixed(4));
    body.style.setProperty("--p3", p3.toFixed(4));
    body.style.setProperty("--flash", (Math.max(0, 1 - Math.abs(t - .78) / .07) * .9).toFixed(3));
    document.documentElement.style.background = p3 > .5 ? "#032c48" : "#bcd9ee";
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
  addEventListener("resize", paint);
  paint();

  const vid = document.querySelector("video.room");
  if (vid && matchMedia("(prefers-reduced-motion: reduce)").matches) { vid.removeAttribute("autoplay"); vid.pause(); }

  // bubbles
  const box = document.querySelector(".bubbles");
  if (box && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (let i = 0; i < 26; i++) {
      const b = document.createElement("i"), s = 4 + Math.random() * 14;
      b.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s}px;` +
        `animation-duration:${7 + Math.random() * 9}s;animation-delay:${-Math.random() * 16}s;--dx:${(Math.random() - .5) * 60}px`;
      box.appendChild(b);
    }
  }
})();
