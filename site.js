(function () {
  function el(tag, props, ...filhos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) k in n ? (n[k] = v) : n.setAttribute(k, v);
    n.append(...filhos.filter((f) => f != null));
    return n;
  }

  function botoes(links) {
    const ul = el("ul", { className: "botoes" });
    for (const { nome, url } of links || []) {
      ul.append(el("li", {}, url
        ? el("a", { className: "botao", href: url, ...(url.startsWith("http") ? { target: "_blank", rel: "noopener" } : {}) }, nome)
        : el("span", { className: "botao espera" }, trTexto("{nome}, em breve", { nome }))));
    }
    return ul;
  }

  /* Com imagem, a capa fica sempre em dithering. Sem imagem, é uma íris que fecha a pupila com o mouse. */
  function capa(p, classe = "") {
    const tela = el("canvas", { className: "dither", "aria-hidden": "true" });
    const no = el("div", { className: "moldura " + classe });
    if (p.capa) {
      const img = el("img", { className: "capa", src: p.capa, alt: "" });
      no.append(img, tela);
      ditherImagem(tela, img, p.cor);
      return { no };
    }
    no.append(tela);
    const iris = criarIris(tela, {
      semente: p.id, cor: p.cor, pupila: 0.27,
      enquadre: (l, a) => ({ x: l * 0.24, y: a * 0.72, r: Math.max(l * 1.02, a * 1.5) })
    });
    return { no, iris };
  }

  const meta = (p) => el("p", { className: "meta" }, el("span", {}, trTexto(p.tipo)), el("span", { className: "status" }, trTexto(p.status)));

  /* modo escuro (padrão) e claro; a escolha fica guardada no navegador de quem visita */
  const raiz = document.documentElement;
  const escuro = () => raiz.dataset.tema !== "claro";
  const botaoTema = document.getElementById("tema");
  function aplicarTema() {
    const nome = escuro() ? tr("Mudar para o modo claro") : tr("Mudar para o modo escuro");
    botaoTema.setAttribute("aria-label", nome);
    botaoTema.title = nome;
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(raiz).getPropertyValue("--fundo").trim();
  }
  botaoTema.addEventListener("click", () => {
    dissolverTela(getComputedStyle(document.body).backgroundColor);
    raiz.dataset.tema = escuro() ? "claro" : "escuro";
    try { localStorage.setItem("tema", raiz.dataset.tema); } catch {}
    aplicarTema();
    dispatchEvent(new Event("tema"));
  });
  aplicarTema();
  addEventListener("idioma", aplicarTema);

  const contato = document.getElementById("lista-contato");
  if (contato) contato.replaceWith(el("ul", { className: "canais" }, ...CONTATO.map(({ nome, url }) =>
    el("li", {}, el("a", { href: url, target: "_blank", rel: "noopener" },
      el("span", { className: "canal" }, nome), el("span", { className: "onde" }, url.replace(/^(https?:\/\/(www\.)?|mailto:)|\/$/g, "")))))));

  const lista = document.getElementById("lista-projetos");
  if (lista) {
    for (const p of PROJETOS) {
      const c = capa(p);
      if (p.censurado) {
        const tarjas = (classe, ...larguras) => el("div", { className: "tarjas " + classe, "aria-hidden": "true" }, ...larguras.map((l) => el("i", { style: `width:${l}%` })));
        lista.append(el("article", { className: "projeto censurado" },
          c.no,
          el("div", { className: "dados" },
            el("h3", {}, p.titulo),
            el("p", { className: "sigilo" }, trTexto("As outras informações deste projeto estão censuradas.")),
            tarjas("curta", 34, 22),
            tarjas("", 88, 96, 61))));
        continue;
      }
      const art = el("article", { className: "projeto" },
        c.no,
        el("div", { className: "dados" },
          el("h3", {}, el("a", { href: "projeto.html?p=" + encodeURIComponent(p.id) }, p.titulo)),
          meta(p),
          el("p", { className: "resumo" }, trTexto(p.resumo)),
          botoes(p.links)));
      if (c.iris) {
        art.addEventListener("pointerenter", () => c.iris.mirar({ p: 0.17 }));
        art.addEventListener("pointerleave", () => c.iris.mirar({ p: 0.27 }));
      }
      lista.append(art);
    }
  }

  const pagina = document.getElementById("pagina-projeto");
  if (pagina) {
    const p = PROJETOS.find((x) => !x.censurado && x.id === new URLSearchParams(location.search).get("p"));
    const titulo = () => { document.title = (p ? p.titulo : tr("Projeto")) + " | Green Iris Interactive"; };
    titulo();
    addEventListener("idioma", titulo);
    if (!p) {
      pagina.append(el("div", { className: "dados" },
        el("h1", {}, trTexto("Projeto não encontrado")),
        el("p", { className: "resumo" }, trTexto("Esse endereço não leva a nenhum projeto. Volte para a lista e escolha outro."))));
    } else {
      const yt = (p.trailer || "").match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
      pagina.append(
        capa(p, "larga").no,
        el("div", { className: "dados" }, meta(p), el("h1", {}, p.titulo), botoes(p.links)),
        el("div", { className: "texto" }, ...(p.texto || []).map((t) => el("p", {}, trTexto(t)))));
      if (yt) pagina.append(trAtributo("Trailer de {titulo}", el("iframe", {
        className: "trailer", allowFullscreen: true,
        src: "https://www.youtube-nocookie.com/embed/" + yt[1]
      }), "title", { titulo: p.titulo }));
      if (p.imagens && p.imagens.length) pagina.append(el("div", { className: "prints" },
        ...p.imagens.map((src, i) => trAtributo("Imagem {n} de {titulo}", el("img", { src, loading: "lazy" }), "alt", { n: i + 1, titulo: p.titulo }))));
    }
  }

  /* a tabela de exame de vista foi medida para o português: linha que passar da largura em outro idioma encolhe */
  const tabela = document.querySelector(".tabela");
  if (tabela) {
    const caber = () => {
      for (const li of tabela.children) {
        li.style.removeProperty("--cabe");
        const texto = document.createRange();
        texto.selectNodeContents(li);
        const sobra = tabela.clientWidth / texto.getBoundingClientRect().width;
        if (sobra < 1) li.style.setProperty("--cabe", (sobra * 0.98).toFixed(3));
      }
    };
    document.fonts.ready.then(caber);
    addEventListener("idioma", () => { caber(); document.fonts.ready.then(caber); });
  }

  const faixa = document.getElementById("faixa");
  if (faixa) faixaDither(faixa);

  const olho = document.getElementById("olho");
  if (olho) {
    /* como num olho de verdade: abre no escuro, fecha no claro */
    const pupila = () => (escuro() ? 0.51 : 0.45);
    const iris = criarIris(olho, {
      semente: "green iris", cor: "verde", pupila: pupila(), nome: true,
      celula: (l) => Math.max(2, Math.round(l / 212)),
      enquadre: (l, a) => ({ x: l / 2, y: a / 2, r: Math.min(l, a) / 2 })
    });
    iris.comecarEm(0.8);
    addEventListener("tema", () => iris.mirar({ p: pupila() }));
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || scrollY > innerHeight || !olho.clientWidth) return;
      const q = olho.getBoundingClientRect();
      const x = (e.clientX - q.left - q.width / 2) / innerWidth;
      const y = (e.clientY - q.top - q.height / 2) / innerHeight;
      iris.mirar({ x: x * 0.2, y: y * 0.2, p: pupila() + Math.min(0.03, Math.hypot(x, y) * 0.05) });
    }, { passive: true });
  }
})();
