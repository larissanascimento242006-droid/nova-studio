/* ---------- Proteção de conteúdo: bloqueia copiar, recortar e menu de contexto ---------- */
(() => {
  const isField = (el) => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable]'));

  const block = (e) => {
    if (isField(e.target)) return;
    e.preventDefault();
  };

  ['contextmenu', 'copy', 'cut', 'dragstart'].forEach((type) => {
    document.addEventListener(type, block);
  });
})();
