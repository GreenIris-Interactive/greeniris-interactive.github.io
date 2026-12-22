/*
  Troca de idioma. Os textos e a lista de idiomas ficam no traducoes.js.
  Fica no <head>, depois do traducoes.js, para a página já nascer no idioma certo.

  Sem escolha guardada, vale o idioma do navegador; se o site não tiver esse idioma, o IDIOMA_PADRAO.
    tr("frase", { nome })                       devolve a frase no idioma atual
    trTexto("frase", { nome })                  texto para pôr na página; muda sozinho quando o idioma muda
    trAtributo("frase", no, "alt", { nome })    o mesmo para um atributo; devolve o nó
    traduzirPagina()                            traduz o que já está escrito no HTML e liga o seletor
  Depois de cada troca sai o evento "idioma", para quem precisa medir ou desenhar de novo.
*/
(function () {
  const raiz = document.documentElement, vivos = [];
  const codigos = IDIOMAS.map(([codigo]) => codigo);

  function inicial() {
    let guardado = null;
    try { guardado = localStorage.getItem("idioma"); } catch {}
    if (codigos.includes(guardado)) return guardado;
    /* sem escolha guardada: o primeiro idioma do navegador que o site tiver */
    for (const l of navigator.languages || []) {
      const c = codigos.find((x) => x.split("-")[0] === l.split("-")[0]);
      if (c) return c;
    }
    return IDIOMA_PADRAO;
  }
  let atual = raiz.lang = inicial();

  window.tr = function (chave, valores = {}) {
    const frase = (atual !== IDIOMA_ORIGINAL && TRADUCOES[chave]?.[atual]) || chave;
    return frase.replace(/\{(\w+)\}/g, (marca, nome) => (nome in valores ? valores[nome] : marca));
  };
  function aoVivo(aplicar) { vivos.push(aplicar); aplicar(); }

  window.trTexto = function (chave, valores) {
    const no = document.createTextNode("");
    aoVivo(() => { no.data = tr(chave, valores); });
    return no;
  };
  window.trAtributo = function (chave, no, atributo, valores) {
    aoVivo(() => no.setAttribute(atributo, tr(chave, valores)));
    return no;
  };

  function trocar(codigo) {
    atual = raiz.lang = codigo;
    try { localStorage.setItem("idioma", codigo); } catch {}
    vivos.forEach((aplicar) => aplicar());
    dispatchEvent(new Event("idioma"));
  }

  /* a lista que abre no botão do globo: setas, Home, End e Esc funcionam, e clicar fora fecha */
  function montarSeletor(botao) {
    const caixa = botao.parentElement, lista = document.createElement("ul");
    lista.className = "idiomas"; lista.hidden = true;
    trAtributo("Idioma", lista, "aria-label");
    const opcoes = IDIOMAS.map(([codigo, nome]) => {
      const opcao = Object.assign(document.createElement("button"), { type: "button", lang: codigo, textContent: nome });
      opcao.addEventListener("click", () => { trocar(codigo); abrir(false); botao.focus(); });
      const item = document.createElement("li");
      item.append(opcao); lista.append(item);
      return opcao;
    });
    const marcar = () => opcoes.forEach((o) => o.setAttribute("aria-current", o.lang === atual));
    function abrir(sim) { lista.hidden = !sim; botao.setAttribute("aria-expanded", sim); }
    const focarAtual = () => opcoes.find((o) => o.lang === atual).focus();
    marcar();
    addEventListener("idioma", marcar);
    caixa.append(lista);

    botao.addEventListener("click", (e) => { abrir(lista.hidden); if (!lista.hidden && !e.detail) focarAtual(); });   /* detail 0: aberto pelo teclado */
    caixa.addEventListener("keydown", (e) => {
      const n = opcoes.indexOf(document.activeElement), total = opcoes.length;
      if (e.key === "Escape" && !lista.hidden) { abrir(false); botao.focus(); return; }
      const alvo = { ArrowDown: (n + 1) % total, ArrowUp: (n - 1 + total) % total, Home: 0, End: total - 1 }[e.key];
      if (alvo === undefined || (lista.hidden && !e.key.startsWith("Arrow"))) return;
      e.preventDefault();
      if (lista.hidden || n < 0) { abrir(true); focarAtual(); } else opcoes[alvo].focus();
    });
    caixa.addEventListener("focusout", (e) => { if (e.relatedTarget && !caixa.contains(e.relatedTarget)) abrir(false); });
    document.addEventListener("pointerdown", (e) => { if (!caixa.contains(e.target)) abrir(false); });
  }

  window.traduzirPagina = function () {
    const passeio = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let no; (no = passeio.nextNode());) {
      const chave = no.data.trim(), alvo = no;
      if (TRADUCOES[chave] && !no.parentElement.closest("script, noscript")) aoVivo(() => { alvo.data = tr(chave); });
    }
    for (const atributo of ["aria-label", "title"])
      for (const no of document.querySelectorAll(`[${atributo}]`)) {
        const chave = no.getAttribute(atributo);
        if (TRADUCOES[chave]) trAtributo(chave, no, atributo);
      }
    montarSeletor(document.getElementById("idioma"));
  };
})();
