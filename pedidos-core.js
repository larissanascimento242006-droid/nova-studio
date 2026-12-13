/* NOVA STUDIO — formulário de pedidos (compartilhado: home + /pedidos) */
(() => {
  "use strict";

  const SB = window.supabase && typeof SUPABASE_URL !== "undefined"
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;
  const genRef = () =>
    "NOVA-" + new Date().getFullYear() + "-" + String(Math.floor(1000 + Math.random() * 9000));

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
    const summaryText = document.getElementById("wizSummaryBody").innerText;
    const answers = collectAnswers();
    const nome = val("w-name");
    const email = val("w-email");
    const zap = val("w-zap") || "-";
    const canal = chipsOn(document.getElementById("channelChips")).join(", ");
    const marca = answers["Marca"] || val("w-brand");
    const base = {
      data: new Date().toISOString(),
      nome: nome,
      email: email,
      whatsapp: zap,
      canal: canal
    };
    const endpoint = form.dataset.endpoint || FORMSPREE_ENDPOINT;
    status.style.color = "var(--lavanda)";
    status.textContent = "⟶ Enviando seu briefing…";
    btnSend.disabled = true;

    let ref = null;
    let salvoNoBanco = false;
    if (SB) {
      try {
        for (let attempt = 0; attempt < 3 && !salvoNoBanco; attempt++) {
          const candidate = genRef();
          const { data: ins, error } = await SB
            .from("pedidos")
            .insert({ ref: candidate, ...base, campos: answers })
            .select("ref")
            .single();
          if (!error) {
            ref = ins.ref;
            salvoNoBanco = true;
          } else if (error.code !== "23505") {
            throw error;
          }
        }
      } catch (err) {
        console.warn("Pedidos: falha ao gravar no banco", err);
      }
    }

    if (salvoNoBanco || !SB) {
      const fs = {
        _subject: "Briefing NOVA STUDIO — " + (marca || nome || "Novo pedido"),
        ...base,
        ...answers
      };
      if (ref) fs["Referência"] = ref;
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(fs)
      }).catch(() => {});
    }

    if (salvoNoBanco) {
      status.textContent = "✦ Briefing enviado com sucesso! Referência " + ref + ". A NOVA entra em contato em breve.";
      form.reset();
      step = 1;
      panels.forEach((p, i) => p.hidden = i !== 0);
      pct.textContent = "1 / " + totalSteps;
      bar.style.width = (1 / totalSteps) * 100 + "%";
      stepLabel.textContent = "Etapa 1 de " + totalSteps;
    } else if (!SB) {
      const body =
        "Nome: " + nome + "\n" +
        "E-mail: " + email + "\n" +
        "WhatsApp: " + zap + "\n" +
        "Canal preferido: " + canal + "\n\n" +
        summaryText;
      window.location.href = "mailto:ola@novastudio.design?subject=" +
        encodeURIComponent("Briefing NOVA STUDIO — " + (marca || nome || "Nova marca")) +
        "&body=" + encodeURIComponent(body);
      status.textContent = "✦ Briefing pronto! Seu e-mail vai abrir com tudo preenchido — é só enviar.";
    } else {
      status.style.color = "var(--iris)";
      status.textContent = "✦ Não foi possível enviar agora — tente novamente em instantes ou fale com a NOVA pelo WhatsApp.";
    }
    btnSend.disabled = false;
  });

})();
