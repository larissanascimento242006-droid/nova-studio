/* NOVA STUDIO — painel de pedidos (área privada) */
(() => {
  "use strict";

  if (!window.supabase || typeof SUPABASE_URL === "undefined") {
    const el = document.getElementById("authErr");
    if (el) {
      el.hidden = false;
      el.textContent = "Não consegui carregar o sistema de login. Desative bloqueadores (adblock) nesta página e recarregue com Ctrl+F5.";
    }
    return;
  }

  const SB = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const $ = (id) => document.getElementById(id);
  const authCard = $("authCard");
  const panel = $("panel");
  const list = $("pedidosList");
  const listStatus = $("listStatus");
  const detalhe = $("pedidoDetalhe");
  const detalheCorpo = $("detalheCorpo");
  const statusSel = $("statusSel");
  const obsTxt = $("obsTxt");
  let pedidoAtual = null;

  const fmtData = (iso) =>
    new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

  const setStatusMsg = (el, txt) => { el.hidden = false; el.textContent = txt; };
  const clearMsgs = () => { $("saveErr").hidden = true; $("saveOk").hidden = true; };

  /* ---------- Sessão ---------- */
  const mostrarPainel = () => {
    if (!panel.hidden) return;
    authCard.hidden = true;
    panel.hidden = false;
    detalhe.hidden = true;
    carregarLista();
  };
  const mostrarLogin = () => {
    authCard.hidden = false;
    panel.hidden = true;
  };

  $("authForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("authErr");
    err.hidden = true;
    const email = $("authEmail").value.trim();
    const senha = $("authPass").value;
    if (!email || !senha) { setStatusMsg(err, "Preencha e-mail e senha."); return; }
    let resultado;
    try {
      resultado = await SB.auth.signInWithPassword({ email, password: senha });
    } catch (e) {
      setStatusMsg(err, "Falha de conexão com o servidor de login. Verifique sua internet, desative bloqueadores e tente de novo.");
      return;
    }
    if (resultado.error) { setStatusMsg(err, "E-mail ou senha incorretos."); return; }
    $("authPass").value = "";
    mostrarPainel();
  });

  SB.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" && session) mostrarPainel();
    if (event === "SIGNED_OUT") mostrarLogin();
  });

  $("btnLogout").addEventListener("click", async () => {
    await SB.auth.signOut();
    mostrarLogin();
  });

  SB.auth.getSession().then(({ data }) => {
    if (data && data.session) mostrarPainel();
  });

  /* ---------- Lista ---------- */
  const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  let renderSeq = 0;
  const carregarLista = async () => {
    const seq = ++renderSeq;
    listStatus.hidden = true;
    list.innerHTML = "";
    const { data, error } = await SB.from("pedidos")
      .select("*")
      .order("created_at", { ascending: false });
    if (seq !== renderSeq) return;
    if (error) { setStatusMsg(listStatus, "Não foi possível carregar os pedidos: " + error.message); return; }
    if (!data || !data.length) { setStatusMsg(listStatus, "Nenhum pedido recebido ainda. ✦"); return; }
    data.forEach((p) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "pedido-card";
      card.innerHTML =
        '<span class="pedido-card__ref mono">' + esc(p.ref) + "</span>" +
        '<span class="pedido-card__marca">' + esc(p.campos?.["Marca"] || p.nome) + "</span>" +
        '<span class="pedido-card__servico mono">' + esc(p.campos?.["Áreas"] || p.campos?.["Serviços"] || "—") + "</span>" +
        '<span class="status-badge mono" data-status="' + esc(p.status) + '">' + esc(p.status) + "</span>" +
        '<span class="pedido-card__data mono">' + fmtData(p.created_at) + "</span>";
      card.addEventListener("click", () => abrirPedido(p));
      list.appendChild(card);
    });
  };

  /* ---------- Detalhe ---------- */
  const abrirPedido = (p) => {
    pedidoAtual = p;
    clearMsgs();
    list.hidden = true;
    listStatus.hidden = true;
    detalhe.hidden = false;
    statusSel.value = p.status || "Novo";
    obsTxt.value = p.observacoes || "";

    const linhas = [];
    const linha = (k, v) => { if (v) linhas.push('<div class="campo"><dt class="mono">' + esc(k) + '</dt><dd>' + esc(v) + "</dd></div>"); };
    linha("Referência", p.ref);
    linha("Recebido em", fmtData(p.created_at));
    linha("Nome", p.nome);
    linha("E-mail", p.email);
    linha("WhatsApp", p.whatsapp);
    linha("Canal preferido", p.canal);
    Object.keys(p.campos || {}).forEach((k) => linha(k, p.campos[k]));
    detalheCorpo.innerHTML = '<dl class="campos">' + linhas.join("") + "</dl>";
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  $("btnVoltar").addEventListener("click", () => {
    detalhe.hidden = true;
    pedidoAtual = null;
    list.hidden = false;
    carregarLista();
  });

  $("btnSalvar").addEventListener("click", async () => {
    if (!pedidoAtual) return;
    clearMsgs();
    const { error } = await SB.from("pedidos")
      .update({ status: statusSel.value, observacoes: obsTxt.value })
      .eq("id", pedidoAtual.id);
    if (error) { setStatusMsg($("saveErr"), "Erro ao salvar: " + error.message); return; }
    pedidoAtual.status = statusSel.value;
    pedidoAtual.observacoes = obsTxt.value;
    setStatusMsg($("saveOk"), "✦ Andamento salvo.");
  });

  /* ---------- Exportações ---------- */
  const mdDoPedido = (p) => {
    const l = [];
    l.push("# Briefing NOVA STUDIO — " + (p.campos?.["Marca"] || p.nome));
    l.push("");
    l.push("- **Referência:** " + p.ref);
    l.push("- **Recebido em:** " + fmtData(p.created_at));
    l.push("- **Nome:** " + (p.nome || "-"));
    l.push("- **E-mail:** " + (p.email || "-"));
    l.push("- **WhatsApp:** " + (p.whatsapp || "-"));
    l.push("- **Canal preferido:** " + (p.canal || "-"));
    l.push("- **Andamento:** " + (p.status || "Novo"));
    if (p.observacoes) l.push("- **Observações internas:** " + p.observacoes);
    Object.keys(p.campos || {}).forEach((k) => l.push("- **" + k + ":** " + p.campos[k]));
    l.push("");
    return l.join("\n");
  };

  $("btnMd").addEventListener("click", () => {
    if (!pedidoAtual) return;
    const blob = new Blob([mdDoPedido(pedidoAtual)], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = pedidoAtual.ref + ".md";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  $("btnPdf").addEventListener("click", () => {
    if (!pedidoAtual) return;
    const p = pedidoAtual;
    const linhas = ["<dt>Referência</dt><dd>" + esc(p.ref) + "</dd>"];
    const add = (k, v) => { if (v) linhas.push("<dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd>"); };
    add("Recebido em", fmtData(p.created_at));
    add("Nome", p.nome); add("E-mail", p.email); add("WhatsApp", p.whatsapp);
    add("Canal preferido", p.canal); add("Andamento", p.status);
    if (p.observacoes) add("Observações internas", p.observacoes);
    Object.keys(p.campos || {}).forEach((k) => add(k, p.campos[k]));
    const w = window.open("", "_blank");
    if (!w) { setStatusMsg($("saveErr"), "Permita pop-ups para exportar o PDF (ou use Exportar .md)."); return; }
    w.document.write(
      '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>' + esc(p.ref) + '</title>' +
      '<style>body{font-family:Georgia,serif;max-width:720px;margin:2rem auto;color:#151A32;padding:0 1rem}' +
      'h1{font-size:1.4rem}dt{font-weight:700;margin-top:.9rem;text-transform:uppercase;font-size:.72rem;letter-spacing:.08em;color:#8B83E6}' +
      'dd{margin:0.15rem 0 0}</style></head><body>' +
      "<h1>Briefing NOVA STUDIO — " + esc(p.campos?.["Marca"] || p.nome) + "</h1>" +
      '<dl>' + linhas.join("") + '</dl></body></html>'
    );
    w.document.close();
    w.focus();
    w.print();
  });
})();
