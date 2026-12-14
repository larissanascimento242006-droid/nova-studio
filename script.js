/* NOVA STUDIO — interações */
(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Preloader + entrada ---------- */
  const preloader = document.getElementById("preloader");
  const novaFlash = document.getElementById("novaFlash");
  const enterSite = () => {
    preloader.classList.add("is-done");
    document.body.classList.add("is-loaded");
  };
  if (prefersReduced) {
    preloader.classList.add("is-done");
    document.body.classList.add("is-loaded");
  } else {
    const introSvg = document.getElementById("nova-intro");
    let entered = false;
    const finishIntro = () => {
      if (entered) return;
      entered = true;
      if (novaFlash) novaFlash.classList.add("is-boom");
      setTimeout(enterSite, 250);
    };
    const playIntro = () => {
      if (!introSvg || typeof introSvg.animate !== "function" || typeof introSvg.getAnimations !== "function") {
        finishIntro();
        return;
      }
      const EASE = { out: "cubic-bezier(.16,1,.3,1)", pop: "cubic-bezier(.34,1.45,.64,1)" };
      const A = (el, kf, o) => el.animate(kf, { fill: "both", easing: EASE.out, ...o });
      const q = (s) => [...introSvg.querySelectorAll(s)];
      const star = q(".star")[0], burst = q(".burst")[0], fh = q(".fh")[0], fv = q(".fv")[0];

      A(star, [{ transform: "scale(0) rotate(-120deg)", opacity: 0 }, { transform: "scale(1) rotate(0)", opacity: 1 }], { delay: 1250, duration: 550, easing: EASE.pop });
      A(burst, [{ transform: "scale(.1)", opacity: 0 }, { opacity: 1, offset: .25 }, { transform: "scale(1.5)", opacity: 0 }], { delay: 1300, duration: 600 });
      A(fh, [{ transform: "scaleX(0)", opacity: 0 }, { transform: "scaleX(1)", opacity: 1, offset: .35 }, { transform: "scaleX(1.1)", opacity: 0 }], { delay: 1300, duration: 550 });
      A(fv, [{ transform: "scaleY(0)", opacity: 0 }, { transform: "scaleY(1)", opacity: 1, offset: .35 }, { transform: "scaleY(1.1)", opacity: 0 }], { delay: 1300, duration: 550 });

      const D = q(".draw"), PEN = "cubic-bezier(.4,0,.25,1)";
      [[0, 150, 290], [1, 350, 470], [2, 800, 550]].forEach(([i, delay, duration]) =>
        A(D[i], [{ strokeDashoffset: 1.04 }, { strokeDashoffset: 0 }], { delay, duration, easing: PEN }));

      A(star, [{ transform: "scale(1)" }, { transform: "scale(1.14) rotate(8deg)" }, { transform: "scale(1)" }], { delay: 1950, duration: 450, easing: "ease-in-out", fill: "forwards" });
      A(fh, [{ opacity: 0, transform: "scaleX(.2)" }, { opacity: .7, transform: "scaleX(.6)" }, { opacity: 0, transform: "scaleX(.8)" }], { delay: 1950, duration: 450, easing: "ease-in-out", fill: "forwards" });

      setTimeout(finishIntro, 2400);
    };
    try {
      playIntro();
    } catch (err) {
      finishIntro();
    }
    setTimeout(enterSite, 3500);
  }
  /* ---------- Starfield ---------- */
  const canvas = document.getElementById("starfield");
  const ctx = canvas.getContext("2d");
  let stars = [];
  let shooting = [];
  let w = 0, h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    w = canvas.width = window.innerWidth * dpr;
    h = canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    const count = Math.min(260, Math.floor((window.innerWidth * window.innerHeight) / 6500));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: (Math.random() * 1.4 + 0.3) * dpr,
      base: Math.random() * 0.55 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.012 + 0.004,
      drift: (Math.random() * 0.06 + 0.01) * dpr,
      hue: Math.random() > 0.82 ? "139,131,230" : "245,246,248"
    }));
  }

  function spawnShootingStar() {
    if (prefersReduced) return;
    shooting.push({
      x: Math.random() * w * 0.8,
      y: Math.random() * h * 0.35,
      len: (Math.random() * 90 + 60) * dpr,
      vx: (Math.random() * 5 + 6) * dpr,
      vy: (Math.random() * 2 + 1.4) * dpr,
      life: 1
    });
  }

  let t = 0;
  function draw() {
    t += 1;
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const tw = s.base + Math.sin(t * s.speed + s.phase) * 0.3;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${s.hue},${Math.max(0.05, tw)})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      s.x += s.drift;
      if (s.x > w) s.x = 0;
    }
    shooting = shooting.filter(m => m.life > 0);
    for (const m of shooting) {
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.len, m.y - m.len * (m.vy / m.vx));
      grad.addColorStop(0, `rgba(203,201,244,${m.life})`);
      grad.addColorStop(1, "rgba(203,201,244,0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4 * dpr;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.len, m.y - m.len * (m.vy / m.vx));
      ctx.stroke();
      m.x += m.vx;
      m.y += m.vy;
      m.life -= 0.012;
    }
    requestAnimationFrame(draw);
  }

  if (!prefersReduced) {
    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(draw);
    setInterval(() => { if (Math.random() > 0.4) spawnShootingStar(); }, 4200);
  } else {
    resize();
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      ctx.beginPath();
      ctx.fillStyle = `rgba(${s.hue},${s.base})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* ---------- Cursor customizado ---------- */
  const cursor = document.getElementById("cursor");
  const dot = document.getElementById("cursorDot");
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let cx = -100, cy = -100, dx = -100, dy = -100;
    window.addEventListener("mousemove", e => {
      dx = e.clientX; dy = e.clientY;
      dot.style.transform = `translate(${dx}px, ${dy}px) translate(-50%,-50%)`;
    });
    (function loop() {
      cx += (dx - cx) * 0.16;
      cy += (dy - cy) * 0.16;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll("a, button, .card, .work, input, textarea").forEach(el => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
    });
  } else {
    cursor.classList.add("is-hidden");
    dot.classList.add("is-hidden");
  }

  /* ---------- Header + progresso ---------- */
  const header = document.getElementById("header");
  const progress = document.getElementById("progress");
  window.addEventListener("scroll", () => {
    header.classList.toggle("is-scrolled", window.scrollY > 40);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${(window.scrollY / max) * 100}%`;
  }, { passive: true });

  /* ---------- Menu mobile ---------- */
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) setMenu(false);
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      }
    }
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  document.querySelectorAll("[data-reveal]").forEach((el, i) => {
    el.style.setProperty("--d", `${(i % 4) * 90}ms`);
    io.observe(el);
  });

  /* ---------- Contadores ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const cio = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      const target = Number(el.dataset.count);
      const start = performance.now();
      const dur = 1600;
      (function tick(now) {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(start);
      cio.unobserve(el);
    }
  }, { threshold: 0.5 });
  counters.forEach(c => cio.observe(c));

  /* ---------- Tilt 3D nos cards (só com mouse) ---------- */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer) document.querySelectorAll("[data-tilt]").forEach(card => {
    card.addEventListener("mousemove", e => {
      if (prefersReduced) return;
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      card.style.transform = `perspective(900px) rotateY(${(px - 0.5) * 7}deg) rotateX(${(0.5 - py) * 7}deg)`;
      card.style.setProperty("--mx", `${px * 100}%`);
      card.style.setProperty("--my", `${py * 100}%`);
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateY(0) rotateX(0)";
    });
  });

  /* ---------- Magnetic buttons (só com mouse) ---------- */
  if (finePointer) document.querySelectorAll("[data-magnetic]").forEach(el => {
    el.addEventListener("mousemove", e => {
      if (prefersReduced) return;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.28;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.28;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "translate(0, 0)";
    });
  });

  /* ---------- Pedidos — formulário em etapas ---------- */
})();

/* ---------- Portfólio — faixa com rolagem automática ---------- */
(() => {
  const grid = document.querySelector(".work-grid");
  if (!grid) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const items = [...grid.children];
  if (reduced || items.length < 2) return;

  items.forEach((item) => {
    const clone = item.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a, button").forEach((el) => el.setAttribute("tabindex", "-1"));
    grid.appendChild(clone);
  });

  let half = 0;
  const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
  const measure = () => {
    half = items.reduce((w, el) => w + el.offsetWidth, 0) + gap * items.length;
  };
  measure();
  window.addEventListener("resize", measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  let holdUntil = 0;
  let inView = true;
  const pause = () => { holdUntil = Infinity; };
  const resume = () => { holdUntil = performance.now() + 2600; };
  grid.addEventListener("touchstart", pause, { passive: true });
  grid.addEventListener("touchend", resume, { passive: true });
  grid.addEventListener("pointerdown", pause);
  grid.addEventListener("pointerup", resume);
  grid.addEventListener("mouseenter", pause);
  grid.addEventListener("mouseleave", resume);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }).observe(grid);

  let acc = 0;
  const SPEED = 0.6;
  (function tick() {
    if (inView && !document.hidden && performance.now() >= holdUntil && half > 0) {
      acc += SPEED;
      if (acc >= 1) {
        const whole = Math.floor(acc);
        grid.scrollLeft += whole;
        acc -= whole;
        if (grid.scrollLeft >= half) grid.scrollLeft -= half;
      }
    }
    requestAnimationFrame(tick);
  })();
})();

/* ---------- Portfólio — detalhes dos projetos ---------- */
(() => {
  const modal = document.getElementById("workModal");
  if (!modal) return;
  const wmImg = document.getElementById("wmImg");
  const wmMeta = document.getElementById("wmMeta");
  const wmTitle = document.getElementById("wmTitle");
  const wmDesc = document.getElementById("wmDesc");

  const open = (card) => {
    const img = card.querySelector(".work__media img");
    wmImg.src = img ? img.src : "";
    wmImg.alt = img ? img.alt : "";
    wmMeta.textContent = card.querySelector(".work__meta")?.textContent || "";
    wmTitle.textContent = card.querySelector(".work__name")?.textContent || "";
    wmDesc.textContent = card.querySelector(".work__desc")?.textContent || "";
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add("is-open"));
    document.body.style.overflow = "hidden";
  };
  const close = () => {
    modal.classList.remove("is-open");
    setTimeout(() => {
      modal.hidden = true;
      document.body.style.overflow = "";
    }, 280);
  };

  document.querySelectorAll(".work[data-work]").forEach((card) => {
    card.addEventListener("click", () => open(card));
  });
  modal.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", close));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) close();
  });
})();

/* ---------- Painel: link do menu visível só com sessão autenticada ---------- */
(() => {
  if (!window.supabase || typeof SUPABASE_URL === "undefined") return;
  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  sb.auth.getSession().then(({ data }) => {
    const link = document.getElementById("navAdminLink");
    if (link && data && data.session) link.hidden = false;
  });
})();

/* ---------- Marquee: repete o conteúdo até cobrir a tela (loop contínuo) ---------- */
(() => {
  const track = document.querySelector(".marquee__track");
  if (!track) return;
  const unit = track.firstElementChild;
  if (!unit) return;
  const fill = () => {
    const unitWidth = unit.offsetWidth;
    if (!unitWidth) return;
    const perHalf = Math.max(1, Math.ceil((window.innerWidth * 1.2) / unitWidth));
    const needed = perHalf * 2;
    while (track.children.length < needed) track.appendChild(unit.cloneNode(true));
    while (track.children.length > needed) track.lastElementChild.remove();
  };
  fill();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fill);
  window.addEventListener("resize", fill);
})();
