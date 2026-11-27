/* ALDEN Studio — interactions */
(() => {
  const body = document.body;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Loader ---------------- */
  const loader = document.getElementById("loader");
  const countEl = document.getElementById("loaderCount");
  let pct = 0;
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  let fontsDone = false;
  fontsReady.then(() => (fontsDone = true));
  const tick = () => {
    const cap = fontsDone ? 100 : 86;
    pct = Math.min(cap, pct + Math.max(1, Math.round((cap - pct) * 0.08)));
    countEl.textContent = pct;
    if (pct >= 100) {
      setTimeout(() => {
        loader.classList.add("is-done");
        body.classList.remove("is-loading");
        body.classList.add("is-ready");
      }, 250);
    } else {
      setTimeout(tick, reduce ? 5 : 28);
    }
  };
  tick();

  /* ---------------- Dithered orb (hero) ---------------- */
  const cv = document.getElementById("dither");
  const ctx = cv.getContext("2d");
  const N = 150;
  cv.width = N; cv.height = N;
  const img = ctx.createImageData(N, N);
  const bayer = [
    0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26,
    12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25,
    15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
  ].map((v) => v / 64);
  let mx = 0, my = 0;
  addEventListener("pointermove", (e) => {
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
  });
  let heroVisible = true;
  new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe(cv);

  const drawOrb = (t) => {
    const d = img.data;
    const lx0 = -0.5 + mx * 0.4, ly0 = -0.6 + my * 0.4, lz0 = 0.65;
    const ll = Math.hypot(lx0, ly0, lz0);
    const lx = lx0 / ll, ly = ly0 / ll, lz = lz0 / ll;
    const ct = Math.cos(t * 0.35), st = Math.sin(t * 0.35);
    for (let j = 0; j < N; j++) {
      const y = (j / N) * 2 - 1;
      for (let i = 0; i < N; i++) {
        const x = (i / N) * 2 - 1;
        const a = Math.atan2(y, x);
        const R = 0.74 + 0.05 * Math.sin(3 * a + t * 0.9) + 0.035 * Math.sin(5 * a - t * 1.3);
        const r2 = x * x + y * y;
        const p = (j * N + i) * 4;
        if (r2 > R * R) { d[p + 3] = 0; continue; }
        const z = Math.sqrt(R * R - r2);
        const nx = x / R, ny = y / R, nz = z / R;
        // rotate the "texture" around Y so the bands appear to spin in 3D
        const rx = nx * ct + nz * st;
        const band = Math.sin(rx * 9 + ny * 3 + t * 0.6) * 0.5 + 0.5;
        let lum = Math.max(0, nx * lx + ny * ly + nz * lz);
        lum = lum * 0.85 + band * 0.22 + Math.pow(nz, 3) * 0.12 - 0.08;
        const on = lum > bayer[(j & 7) * 8 + (i & 7)];
        if (on) { d[p] = 255; d[p + 1] = 255; d[p + 2] = 255; d[p + 3] = 235; }
        else { d[p] = 28; d[p + 1] = 28; d[p + 2] = 28; d[p + 3] = 215; }
      }
    }
    ctx.putImageData(img, 0, 0);
  };
  let last = 0;
  const loop = (now) => {
    if (heroVisible && now - last > 40) { drawOrb(now / 1000); last = now; }
    requestAnimationFrame(loop);
  };
  drawOrb(0);
  if (!reduce) requestAnimationFrame(loop);

  /* ---------------- About: word-by-word reveal ---------------- */
  const about = document.getElementById("aboutText");
  const wrapWords = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
          else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName === "B") wrapWords(n);
    });
  };
  wrapWords(about);
  const words = [...about.querySelectorAll(".w")];

  /* ---------------- Spiral of client cards ---------------- */
  const clients = [
    ["Nusa Coffee", "serif", "nusa."],
    ["Payly", "sans", "payly"],
    ["Rumah Kayu", "serif", "Rumah Kayu"],
    ["Orbit Labs", "mono", "ORBIT"],
    ["Kala Skincare", "serif", "kala"],
    ["Voya Travel", "sans", "voya"],
    ["Teduh Living", "serif", "Teduh"],
    ["Fieldnote", "mono", "FIELDNOTE"],
    ["Bloom Health", "sans", "bloom"],
    ["Arus Energy", "mono", "ARUS"],
    ["Lumi Kids", "sans", "lumi"],
    ["Sagara Resort", "serif", "Sagara"],
    ["Pixa", "sans", "pixa"],
    ["Halo Bank", "mono", "HALO"],
  ];
  const suits = ["♠", "♦", "♣", "♥"];
  const helix = document.getElementById("helix");
  const STEP = 30, RAD = Math.min(185, innerWidth * 0.36), RISE = 34;
  clients.forEach(([name, style, mark], i) => {
    const el = document.createElement("div");
    el.className = "pcard";
    el.setAttribute("role", "listitem");
    el.setAttribute("aria-label", name);
    const s = suits[i % 4];
    const glyph = style === "sans" ? '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="10" cy="10" r="3" fill="currentColor"/></svg>' : "";
    el.innerHTML = `
      <div class="pcard__face">
        <span class="pcard__corner pcard__corner--tl">A<small>${s}</small></span>
        <span class="pcard__logo pcard__logo--${style}">${glyph}${mark}</span>
        <span class="pcard__corner pcard__corner--br">A<small>${s}</small></span>
      </div>
      <div class="pcard__back"></div>`;
    const y = (i - (clients.length - 1) / 2) * RISE;
    el.style.transform = `rotateY(${i * STEP}deg) translateZ(${RAD}px) translateY(${y}px)`;
    helix.appendChild(el);
  });
  let helixAngle = 0;

  /* ---------------- Scroll-driven bits ---------------- */
  const onScroll = () => {
    const vh = innerHeight;
    // about words
    const r = about.getBoundingClientRect();
    const prog = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const k = Math.round(prog * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < k));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const spin = () => {
    const sr = helix.parentElement.getBoundingClientRect();
    const scrollPart = (innerHeight - sr.top) * 0.18;
    helixAngle += reduce ? 0 : 0.06;
    helix.style.transform = `rotateZ(-12deg) rotateX(-6deg) rotateY(${-(helixAngle + scrollPart)}deg)`;
    requestAnimationFrame(spin);
  };
  spin();

  /* ---------------- In-view triggers ---------------- */
  const fadeTargets = document.querySelectorAll(".trusted__intro, .stats, .services .h2, .footer__name, .about > .label");
  fadeTargets.forEach((el) => el.classList.add("in-view-fade"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  fadeTargets.forEach((el) => io.observe(el));

  // case studies: staged reveal, parallax + tilt
  const caseParts = document.querySelectorAll(".case__head, .case__body");
  const caseIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); caseIO.unobserve(e.target); } });
  }, { threshold: 0.25 });
  caseParts.forEach((el) => caseIO.observe(el));

  const visuals = [...document.querySelectorAll(".case__visual")].map((el) => ({ el, py: 0, rx: 0, ry: 0, trx: 0, try_: 0 }));
  visuals.forEach((v) => {
    v.el.addEventListener("pointermove", (e) => {
      const r = v.el.getBoundingClientRect();
      v.try_ = ((e.clientX - r.left) / r.width - 0.5) * 10;
      v.trx = -((e.clientY - r.top) / r.height - 0.5) * 8;
    });
    v.el.addEventListener("pointerleave", () => { v.trx = 0; v.try_ = 0; });
  });
  const caseLoop = () => {
    const vh = innerHeight;
    visuals.forEach((v) => {
      const r = v.el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const target = ((r.top + r.height / 2) - vh / 2) * -0.06;
      v.py += (target - v.py) * 0.1;
      v.rx += (v.trx - v.rx) * 0.08;
      v.ry += (v.try_ - v.ry) * 0.08;
      v.el.style.setProperty("--py", v.py.toFixed(2) + "px");
      v.el.style.setProperty("--rx", v.rx.toFixed(2) + "deg");
      v.el.style.setProperty("--ry", v.ry.toFixed(2) + "deg");
    });
    requestAnimationFrame(caseLoop);
  };
  if (!reduce) requestAnimationFrame(caseLoop);

  // stats count-up
  const counters = document.querySelectorAll("[data-count]");
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, end = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0;
      const t0 = performance.now(), dur = 1600;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = (end * eased).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      cio.unobserve(el);
    });
  }, { threshold: 0.6 });
  counters.forEach((c) => cio.observe(c));

  // services fan
  const fan = document.getElementById("fan");
  new IntersectionObserver(([e], obs) => {
    if (e.isIntersecting) { fan.classList.add("is-open"); obs.disconnect(); }
  }, { threshold: 0.35 }).observe(fan);

  /* ---------------- Smooth, slower scrolling (Lenis) ---------------- */
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({
      duration: 1.6,                                   // longer glide
      easing: (t) => 1 - Math.pow(1 - t, 4),           // soft ease-out
      wheelMultiplier: 0.7,                            // less distance per wheel tick
      touchMultiplier: 1.2,
      smoothWheel: true,
    });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.on("scroll", onScroll);

    // anchor links glide too
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (id.length < 2) return;
        const el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { duration: 2 });
      });
    });

    // keep page locked while the loader is visible
    if (body.classList.contains("is-loading")) {
      lenis.stop();
      const wait = setInterval(() => {
        if (!body.classList.contains("is-loading")) { lenis.start(); clearInterval(wait); }
      }, 100);
    }
  }

  /* ---------------- Copy email ---------------- */
  const copyBtn = document.getElementById("copyMail");
  const doCopy = (ev) => {
    ev.preventDefault(); ev.stopPropagation();
    navigator.clipboard?.writeText("hello@aldenstudio.co").then(() => {
      copyBtn.textContent = "Copied";
      setTimeout(() => (copyBtn.textContent = "Copy"), 1600);
    });
  };
  copyBtn.addEventListener("click", doCopy);
  copyBtn.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && doCopy(e));
})();
