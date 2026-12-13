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
    playIntro();
    setTimeout(enterSite, 7000);
  }

  /* ---------- Starfield ---------- */
  const canvas = document.getElementById("starfield");
  const ctx = canvas.getContext("2d");
  let stars = [];
  let shooting = [];
  let w = 0, h = 0;

  function resize() {
    w = canvas.width = window.innerWidth * devicePixelRatio;
    h = canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    const count = Math.min(260, Math.floor((window.innerWidth * window.innerHeight) / 6500));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: (Math.random() * 1.4 + 0.3) * devicePixelRatio,
      base: Math.random() * 0.55 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.012 + 0.004,
      drift: (Math.random() * 0.06 + 0.01) * devicePixelRatio,
      hue: Math.random() > 0.82 ? "139,131,230" : "245,246,248"
    }));
  }

  function spawnShootingStar() {
    if (prefersReduced) return;
    shooting.push({
      x: Math.random() * w * 0.8,
      y: Math.random() * h * 0.35,
      len: (Math.random() * 90 + 60) * devicePixelRatio,
      vx: (Math.random() * 5 + 6) * devicePixelRatio,
      vy: (Math.random() * 2 + 1.4) * devicePixelRatio,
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
      ctx.lineWidth = 1.4 * devicePixelRatio;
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
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  }));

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

  /* ---------- Tilt 3D nos cards ---------- */
  document.querySelectorAll("[data-tilt]").forEach(card => {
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

  /* ---------- Magnetic buttons ---------- */
  document.querySelectorAll("[data-magnetic]").forEach(el => {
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
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  const panels = [...form.querySelectorAll(".wiz__panel")];
  const stepLabel = document.getElementById("wizStepLabel");
  const pct = document.getElementById("wizPct");
  const bar = document.getElementById("wizBar");
  const btnNext = document.getElementById("wizNext");
  const btnBack = document.getElementById("wizBack");
  const btnSend = document.getElementById("wizSend");
  const totalSteps = panels.length;
  let step = 1;

  const val = (id) => (document.getElementById(id)?.value || "").trim();
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const chipsOn = (scope) => [...scope.querySelectorAll(".chip.is-on")].map((c) => c.textContent.trim());

  form.querySelectorAll(".chips").forEach((group) => {
    group.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      if (group.dataset.multi !== undefined) {
        chip.classList.toggle("is-on");
      } else {
        const wasOn = chip.classList.contains("is-on");
        group.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-on"));
        if (!wasOn) chip.classList.add("is-on");
        if (group.querySelector("[data-other]")) {
          const otherWrap = document.getElementById(group.querySelector("[data-other]").dataset.other);
          if (otherWrap) otherWrap.hidden = !chip.classList.contains("is-on");
        }
      }
      if (chip.dataset.sub) {
        document.getElementById(chip.dataset.sub).hidden = !chip.classList.contains("is-on");
      }
      const err = chip.closest(".wiz__panel")?.querySelector("[data-err]");
      if (err) err.hidden = true;
    });
  });

  const paint = () => {
    panels.forEach((p) => p.classList.toggle("is-active", +p.dataset.step === step));
    stepLabel.textContent = "ETAPA 0" + step + " / 0" + totalSteps;
    const progress = Math.round((step / totalSteps) * 100);
    pct.textContent = progress + "%";
    bar.style.width = progress + "%";
    btnBack.hidden = step === 1;
    btnNext.hidden = step === totalSteps;
    btnSend.hidden = step !== totalSteps;
  };

  const showErr = (panel, msg) => {
    const err = panel.querySelector("[data-err]");
    if (err) { err.textContent = "✕ " + msg; err.hidden = false; }
    return false;
  };

  const validate = (n) => {
    const panel = form.querySelector('[data-step="' + n + '"]');
    if (n === 1) {
      if (chipsOn(document.getElementById("areasChips")).length === 0) {
        return showErr(panel, "Escolha pelo menos uma área para continuar.");
      }
    }
    if (n === 2) {
      if (!val("w-brand")) return showErr(panel, "Conte o nome da sua marca para continuar.");
      const goal = chipsOn(document.getElementById("goalChips"));
      const ident = chipsOn(document.getElementById("idChips"));
      if (goal.length === 0 || ident.length === 0) {
        return showErr(panel, "Escolha o objetivo principal e a opção de identidade visual.");
      }
    }
    if (n === 5) {
      if (!val("w-name")) return showErr(panel, "Precisamos do nome do responsável.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("w-email"))) return showErr(panel, "Precisamos de um e-mail válido.");
      if (chipsOn(document.getElementById("channelChips")).length === 0) return showErr(panel, "Escolha o canal preferido para falarmos.");
      if (!document.getElementById("w-privacy").checked) return showErr(panel, "É preciso ler e aceitar a política de privacidade.");
    }
    return true;
  };

  const collectAnswers = () => {
    const answers = {};
    const line = (k, v) => { if (v && v.length) answers[k] = v; };
    const services = [];
    ["subBranding", "subSocial", "subCreative"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el.hidden) services.push(...chipsOn(el));
    });
    line("Áreas", chipsOn(document.getElementById("areasChips")).join(", "));
    line("Serviços", services.join(", "));
    line("Marca", val("w-brand"));
    line("Ramo de atuação", val("w-segment"));
    line("Instagram ou site", val("w-insta"));
    line("Sobre a empresa", val("w-desc"));
    line("Público-alvo", val("w-public"));
    const goal = chipsOn(document.getElementById("goalChips"));
    line("Objetivo", goal.includes("Outro") && val("w-goal-input") ? "Outro — " + val("w-goal-input") : goal.join(", "));
    line("Identidade visual", chipsOn(document.getElementById("idChips")).join(", "));
    const p3 = form.querySelector('[data-step="3"]');
    const g3 = [...p3.querySelectorAll(".chips")];
    line("Tipo de projeto", chipsOn(g3[0]).join(", "));
    line("Quantidade", chipsOn(g3[1]).join(", "));
    line("Formatos", chipsOn(g3[2]).join(", "));
    line("Estética", chipsOn(g3[3]).join(", "));
    line("Referências", val("w-refs"));
    line("Cores ou elementos obrigatórios", val("w-colors"));
    line("Informações e observações", val("w-info"));
    const g4 = [...form.querySelector('[data-step="4"]').querySelectorAll(".chips")];
    line("Prazo", chipsOn(g4[0]).join(", "));
    line("Investimento estimado", chipsOn(g4[1]).join(", "));
    line("Contratação", chipsOn(g4[2]).join(", "));
    return answers;
  };

  const buildSummary = () => {
    const rows = [];
    const answers = collectAnswers();
    Object.keys(answers).forEach((k) => rows.push("<p><strong>" + k + ":</strong> " + esc(answers[k]) + "</p>"));
    document.getElementById("wizSummaryBody").innerHTML = rows.join("");
    document.getElementById("wizSummary").hidden = false;
  };

  btnNext.addEventListener("click", () => {
    if (!validate(step)) return;
    if (step === 4) buildSummary();
    step += 1;
    paint();
  });
  btnBack.addEventListener("click", () => {
    step = Math.max(1, step - 1);
    paint();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate(5)) return;
    const channel = chipsOn(document.getElementById("channelChips")).join(", ");
    const summaryText = document.getElementById("wizSummaryBody").innerText;
    const payload = {
      _subject: "Briefing NOVA STUDIO — " + (val("w-brand") || val("w-name") || "Novo pedido"),
      data: new Date().toISOString(),
      nome: val("w-name"),
      email: val("w-email"),
      whatsapp: val("w-zap") || "-",
      canal: channel,
      ...collectAnswers()
    };
    const endpoint = form.dataset.endpoint || "";

    if (endpoint) {
      status.style.color = "var(--lavanda)";
      status.textContent = "⟶ Enviando seu briefing…";
      btnSend.disabled = true;
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.ok === false) throw new Error("envio recusado");
        status.textContent = "✦ Briefing enviado com sucesso! A NOVA entra em contato em breve.";
        form.reset();
        step = 1;
        panels.forEach((p, i) => p.hidden = i !== 0);
        pct.textContent = "1 / " + totalSteps;
        bar.style.width = (1 / totalSteps) * 100 + "%";
        stepLabel.textContent = "Etapa 1 de " + totalSteps;
      } catch (err) {
        status.textContent = "✦ Não foi possível enviar agora — tente novamente ou fale com a gente pelo WhatsApp.";
      } finally {
        btnSend.disabled = false;
      }
      return;
    }

    status.style.color = "var(--lavanda)";
    status.textContent = "⟶ Preparando seu briefing…";
    const body =
      "Nome: " + payload.nome + "\n" +
      "E-mail: " + payload.email + "\n" +
      "WhatsApp: " + (payload.whatsapp || "-") + "\n" +
      "Canal preferido: " + payload.canal + "\n\n" +
      summaryText;
    window.location.href = "mailto:ola@novastudio.design?subject=" +
      encodeURIComponent("Briefing NOVA STUDIO — " + (payload["Marca"] || payload.nome || "Nova marca")) +
      "&body=" + encodeURIComponent(body);
    setTimeout(() => {
      status.textContent = "✦ Briefing pronto! Seu e-mail vai abrir com tudo preenchido — é só enviar.";
    }, 700);
  });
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
