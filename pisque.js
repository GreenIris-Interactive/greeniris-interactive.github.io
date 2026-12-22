/*
  Minijogo "Não pisque.": ciscos voam até o olho e é preciso tocar neles antes que cheguem.
  Usa o pintarIris e o coresDe do iris.js. O recorde fica só no navegador de quem joga.
  No teclado, espaço ou Enter com o olho em foco tira o cisco mais próximo, com uma pausa entre um e outro.
*/
(function () {
  const tela = document.getElementById("jogo");
  if (!tela) return;
  const caixa = tela.parentElement, ctx = tela.getContext("2d");
  const botao = document.getElementById("jogar"), aviso = document.getElementById("aviso");
  const verde = coresDe("verde"), ambar = coresDe("ambar");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const claro = () => document.documentElement.dataset.tema === "claro";
  let C = 2;                                    /* tamanho de cada quadradinho, em pixels */
  let L = 0, A = 0, R = 0;
  let estado = "espera", tempo = 0, proximo = 0, ciscos = [], restos = [], aberto = 1, olhar = { x: 0, y: 0 }, pausa = 0, relogio = 0;
  let fim = 0, aperto = 0, preso = null;        /* fim: segundos desde a piscada; preso: o cisco que entrou */
  let recorde = 0;
  try { recorde = +localStorage.getItem("pisque") || 0; } catch {}

  const segundos = (v) => v.toLocaleString(document.documentElement.lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " s";
  function placar() {
    document.getElementById("tempo").textContent = segundos(tempo);
    document.getElementById("recorde").textContent = segundos(recorde);
  }
  function textos() {
    botao.textContent = estado === "fim" ? tr("De novo") : tr("Começar");
    aviso.textContent = estado === "fim" ? tr("Você piscou.") : tr("Toque nos ciscos antes que eles cheguem ao olho.");
    placar();
  }

  function comecar() {
    estado = "jogo"; tempo = 0; proximo = 0.4; ciscos = []; restos = []; pausa = 0; aperto = 0; preso = null;
    botao.hidden = true;
    aviso.textContent = tr("Toque nos ciscos antes que eles cheguem ao olho.");
    tela.focus({ preventScroll: true });
    caixa.scrollIntoView({ block: "center", behavior: "instant" });      /* a arena inteira livre dos menus */
    placar();
  }
  function acabar() {
    estado = "fim"; fim = 0; ciscos = [];
    if (tempo > recorde) { recorde = tempo; try { localStorage.setItem("pisque", recorde.toFixed(1)); } catch {} }
    window.tocar?.("toque-1", 0.9);
    botao.hidden = false;
    textos();
  }
  function tirar(c) {
    ciscos.splice(ciscos.indexOf(c), 1);
    for (let i = 0; i < 9; i++) { const g = Math.random() * 6.28, v = 15 + Math.random() * 45; restos.push({ x: c.x, y: c.y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, t: 0.4 }); }
    window.tocar?.("toque-" + (2 + ((Math.random() * 2) | 0)), 0.5);
  }
  const longe = (c) => Math.hypot(c.x - L / 2, c.y - A / 2);

  function andar(dt) {
    relogio += dt;
    for (const p of restos) { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }
    restos = restos.filter((p) => p.t > 0);
    let alvo = { x: 0, y: 0 };
    if (estado === "jogo") {
      tempo += dt; pausa -= dt; proximo -= dt;
      if (proximo <= 0) {
        const g = Math.random() * 6.28, d = Math.min(L, A) / 2;
        /* nasce na borda do quadro, na direção sorteada */
        const e = Math.min((L / 2 - 4) / Math.abs(Math.cos(g) || 1e-6), (A / 2 - 4) / Math.abs(Math.sin(g) || 1e-6));
        ciscos.push({ tipo: (Math.random() * CISCOS.length) | 0, gira: Math.random() * 4, x: L / 2 + Math.cos(g) * e, y: A / 2 + Math.sin(g) * e, v: d * (0.2 + Math.min(0.35, tempo * 0.007)) });
        proximo = Math.max(0.34, 1.15 - tempo * 0.02);
      }
      for (const c of ciscos) { const d = longe(c); c.x += ((L / 2 - c.x) / d) * c.v * dt; c.y += ((A / 2 - c.y) / d) * c.v * dt; }
      const perto = ciscos.slice().sort((a, b) => longe(a) - longe(b))[0];
      if (perto) {
        const d = longe(perto);
        alvo = { x: ((perto.x - L / 2) / d) * 0.24, y: ((perto.y - A / 2) / d) * 0.2 };
        if (d < R * 0.8) { preso = perto; acabar(); }
      }
      placar();
    } else if (!calmo) alvo = { x: Math.sin(relogio * 0.7) * 0.14, y: Math.sin(relogio * 0.43) * 0.06 };
    const k = 1 - Math.exp(-dt * 8);
    olhar.x += (alvo.x - olhar.x) * k; olhar.y += (alvo.y - olhar.y) * k;
    if (estado === "fim") {
      fim += dt;
      aberto = calmo ? 0 : trilha(FECHAR, fim);
      aperto = calmo ? 0 : trilha(APERTAR, fim);
    } else if (estado === "jogo") aberto += (1 + (ciscos.some((c) => longe(c) < R * 2) ? 0.09 : 0) - aberto) * (1 - Math.exp(-dt * 11));   /* arregala com cisco perto */
    else aberto = calmo ? 1 : trilha(PISCAR, relogio % 4.6);
  }

  /* ---- animação: [segundo, valor], com chegada macia entre um ponto e outro ---- */
  const PISCAR = [[0, 1], [3, 1], [3.09, 0], [3.14, 0], [3.4, 1], [3.55, 1], [3.63, 0.12], [3.84, 1]];
  const FECHAR = [[0, 1.09], [0.08, 0.42], [0.2, 0.7], [0.27, 0.2], [0.37, 0.42], [0.52, 0]];      /* treme duas vezes e fecha */
  const APERTAR = [[0, 0], [0.46, 0], [0.6, 1], [0.95, 0.75], [1.05, 1], [1.7, 0.25]];             /* espreme e relaxa */
  function trilha(pontos, t) {
    for (let i = 1; i < pontos.length; i++) {
      const [t0, a] = pontos[i - 1], [t1, b] = pontos[i];
      if (t < t1) { const k = Math.max(0, (t - t0) / (t1 - t0)); return a + (b - a) * k * k * (3 - 2 * k); }
    }
    return pontos[pontos.length - 1][1];
  }

  /* ---- desenho ---- */
  /* cada número é um tom do âmbar, do escuro (1) ao claro (4): grão, felpa, lasca e fiapo */
  const CISCOS = [
    ["...1111...", "..133221..", ".13443221.", "1344332221", "1343322211", "1233222111", ".12222111.", "..121111..", "...111...."],
    ["....2...2.", ".2..3..2..", "..2.33.2..", "...3443.22", "22344433..", "..3444332.", "..233433.2", ".2..32.2..", "2...2...2."],
    [".......11.", ".....1331.", "...113431.", "..1344321.", ".1343221..", "13332211..", "1222111...", "11111.....", ".........."],
    ["..........", ".332......", "34432.....", "33.343....", "2...343...", ".....343.3", "......3443", ".......332", ".........."]
  ];
  const TRAMA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const DESCE = new Map();                                            /* cada cor e o tom logo abaixo dela, para a sombra */
  for (const p of [verde, ambar]) p.forEach((cor, i) => DESCE.set(cor, p[Math.max(0, i - 1)]));

  function desenhar() {
    const px = new Uint32Array(L * A), cx = L / 2, cy = A / 2, larg = R * 1.85, dia = claro();
    const por = (x, y, cor) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < L && y < A) px[y * L + x] = cor; };
    const tom = (v, x, y) => { v = Math.min(4, Math.max(0, v)); const i = Math.min(3, v | 0); return verde[v - i > TRAMA[(y & 3) * 4 + (x & 3)] ? i + 1 : i]; };
    const iris = new Uint32Array(pintarIris(L, A, { x: cx + olhar.x * R * 0.8, y: cy + olhar.y * R * 0.6, r: R * 0.94, p: estado === "jogo" ? 0.34 : 0.44, dx: olhar.x * 0.4, dy: olhar.y * 0.4, semente: "green iris", cor: "verde" }).buffer);

    /* as curvas do olho; u vai de -1 (canto de dentro) a 1 (canto de fora, um pouco mais alto) */
    const canto = (u) => cy + R * (0.16 - 0.13 * u);
    const arco = (u, f) => Math.max(0, 1 - Math.abs(u) ** f);
    const cima = (u) => canto(u) - R * 1.1 * arco(u + 0.1 * (1 - u * u), 2.3);
    const baixo = (u) => canto(u) + R * 0.76 * arco(u - 0.1 * (1 - u * u), 2.1);
    const uniao = (u) => canto(u) + R * (0.44 - 0.2 * aperto) * arco(u, 2);        /* onde as pálpebras se encontram */
    const mistura = (a, b, k) => a + (b - a) * k;
    const bordaCima = (u) => mistura(uniao(u), cima(u), aberto);
    const bordaBaixo = (u) => mistura(uniao(u), baixo(u), Math.min(1, aberto * 1.25));
    const dobra = (u) => cima(u) - R * (0.34 - 0.16 * aperto) * arco(u, 4) + R * 0.2 * aperto * arco(u, 2);
    const linha = verde[dia ? 0 : 3], traco = Math.max(1, Math.round(R / 24));

    for (let x = Math.floor(cx - larg); x <= cx + larg; x++) {
      const u = (x + 0.5 - cx) / larg;
      if (Math.abs(u) >= 1 || x < 0 || x >= L) continue;
      const t = bordaCima(u), b = bordaBaixo(u), d = dobra(u), f = baixo(u) + R * 0.16 * arco(u, 3), meio = Math.sqrt(1 - u * u);
      for (let y = Math.max(0, Math.floor(d)); y <= Math.min(A - 1, f); y++) {
        const i = y * L + x;
        if (y < t) {                                                    /* pálpebra de cima: redonda, com a luz vindo do alto */
          const k = (y - d) / Math.max(1, t - d), luz = Math.sin(Math.min(1, k * 1.05) * Math.PI) * meio;
          px[i] = y - d < traco ? linha : tom((dia ? 2 : 0.7) + luz * 1.55 - 0.25 * Math.max(0, u), x, y);
        } else if (y > b) {                                             /* pálpebra de baixo */
          const k = (y - b) / Math.max(1, f - b);
          if (k < 1) px[i] = tom((dia ? 3 : 1.75) * (1 - k * 0.75) * meio + (dia ? 1.1 * k : 0), x, y);
          if (dia && k > 0.55 && TRAMA[(y & 3) * 4 + (x & 3)] < (k - 0.55) * 2) px[i] = 0;    /* some no papel */
        } else {
          const lado = Math.abs(u), sombra = (y - t) / (R * 0.3);
          let cor = iris[i] || tom(4.35 - lado ** 3 * 2.6 - 0.8 * Math.max(0, (y - cy) / R) ** 2, x, y);
          if (!iris[i] && u < -0.86) cor = ambar[u < -0.93 ? 2 : 3];    /* canto de dentro */
          if (sombra < 1 && 1 - sombra > TRAMA[(y & 3) * 4 + (x & 3)] * 0.9) cor = DESCE.get(cor) ?? cor;
          px[i] = cor;
        }
      }
    }
    if (preso && aberto > 0.02) cisco(preso.x, preso.y, preso, (x, y, cor) => { const u = (x - cx) / larg; if (Math.abs(u) < 1 && y > bordaCima(u) && y < bordaBaixo(u)) por(x, y, cor); });

    /* contorno grosso em cima, fino embaixo; fechado, os dois viram uma linha só */
    const risco = verde[0], grosso = Math.max(2, Math.round(R / 11));
    for (let x = Math.ceil(cx - larg); x < cx + larg; x++) {
      const u = (x + 0.5 - cx) / larg, t = bordaCima(u), g = Math.max(1, Math.round(grosso * (0.45 + 0.55 * arco(u - 0.15, 2))));
      for (let j = 0; j < g; j++) por(x, t - j, risco);
      if (!dia) por(x, t - g, verde[3]);
      if (aberto > 0.06) por(x, bordaBaixo(u), dia ? risco : verde[3]);
    }

    /* cílios: curvos, apontam para cima com o olho aberto e descem junto com a pálpebra */
    const fecha = 1 - Math.min(1, Math.max(0, aberto));
    const cilio = (u, y, dir, tam) => {
      const n = Math.ceil(tam), abre = u * 0.95 + 0.12;
      for (let i = 0; i <= n; i++) {
        const k = i / n, X = cx + u * larg + abre * tam * k * (0.75 + 0.35 * k), Y = y + dir * tam * (k - 0.3 * k * k);
        por(X, Y, linha); if (k < 0.55) por(X + 1, Y, linha);
      }
    };
    for (let i = 0; i < 11; i++) {
      const u = -0.8 + i * 0.165, tam = R * (0.24 + 0.17 * arco(u - 0.3, 2)) * (i % 2 ? 0.82 : 1);
      cilio(u, bordaCima(u) - (1 - fecha) * grosso, mistura(-1, 1, fecha) || 0.01, tam * (0.55 + 0.45 * Math.abs(1 - 2 * fecha)));
    }
    if (fecha < 0.9) for (let i = 0; i < 7; i++) { const u = -0.55 + i * 0.2; cilio(u, bordaBaixo(u) + 1, 0.8, R * 0.13); }

    /* rugas do aperto, no canto de fora, e a lágrima */
    if (aperto > 0.3) for (const g of [-0.42, 0, 0.42]) for (let i = 0; i < R * 0.3 * aperto; i++) por(cx + larg * 1.05 + i * Math.cos(g), canto(1) + g * R * 0.35 + i * Math.sin(g), linha);
    if (estado === "fim" && !calmo && fim > 0.8) {
      const cai = fim - 1.15, u = 0.42, x = cx + u * larg, y0 = uniao(u) + 2, y = y0 + (cai > 0 ? 90 * cai * cai * (R / 38) : 0), l = Math.min(1, (fim - 0.8) / 0.35) * R * 0.13;
      if (y < A + l * 3) for (let j = -Math.ceil(l * 2.2); j <= l; j++) for (let i = -Math.ceil(l); i <= l; i++) {
        const w = j < 0 ? l * (1 + j / (l * 2.2)) : Math.sqrt(Math.max(0, l * l - j * j));
        if (Math.abs(i) <= w) por(x + i, y + l * 2 + j, verde[Math.abs(i) > w - 1 || j > l - 1.2 ? 2 : i < 0 && j < l * 0.3 ? 4 : 3]);
      }
    }

    for (const c of ciscos) {
      const d = longe(c), ux = (c.x - cx) / d, uy = (c.y - cy) / d;
      for (let i = 1; i <= 7; i++) {                                    /* poeira solta atrás, cada vez mais rala */
        const e = 8 + i * 3, o = Math.sin(relogio * 9 + i * 2.1 + c.gira) * (0.6 + i * 0.35), l = i < 3 ? 2 : 1;
        for (let k = 0; k < l * l; k++) por(c.x + ux * e - uy * o + (k % l), c.y + uy * e + ux * o + ((k / l) | 0), ambar[i < 4 ? 2 : 1]);
      }
      cisco(c.x, c.y, c, por);
    }
    for (const p of restos) { const l = p.t > 0.25 ? 2 : 1; for (let k = 0; k < l * l; k++) por(p.x + (k % l), p.y + ((k / l) | 0), ambar[p.t > 0.3 && !dia ? 3 : 2]); }
    ctx.putImageData(new ImageData(new Uint8ClampedArray(px.buffer), L, A), 0, 0);
  }
  /* o cisco gira de quarto em quarto de volta enquanto voa */
  function cisco(cx, cy, c, por) {
    const m = CISCOS[c.tipo], g = ((estado === "jogo" ? relogio * 5 : 0) + c.gira) & 3;
    const z = C === 2 ? 1.6 : 1.4, n = Math.ceil(6.5 * z), dia = claro();
    const ler = (x, y) => {
      x = Math.round(x / z); y = Math.round(y / z);
      for (let k = 0; k < g; k++) [x, y] = [y, -x];
      const v = m[y + 4]?.[x + 5];
      return v && v !== "." ? +v : 0;
    };
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
      const v = ler(x, y);
      if (v) por(cx + x, cy + y, ambar[Math.max(1, v - (dia && v < 4 ? 1 : 0))]);
      else if (ler(x + 1, y) || ler(x - 1, y) || ler(x, y + 1) || ler(x, y - 1)) por(cx + x, cy + y, ambar[0]);   /* contorno: destaca na frente do olho */
    }
  }

  let quadro = 0, antes = 0;
  function volta(agora) {
    const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora;
    andar(Math.max(0, dt)); desenhar();
    quadro = requestAnimationFrame(volta);
  }
  /* fora da tela o jogo pausa */
  const visto = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !quadro) { antes = performance.now(); quadro = requestAnimationFrame(volta); }
    else if (!e.isIntersecting) { cancelAnimationFrame(quadro); quadro = 0; }
  });
  const tamanho = new ResizeObserver(() => {
    C = caixa.clientWidth < 520 ? 2 : 3;
    const l = Math.max(60, Math.floor(caixa.clientWidth / C)), a = Math.max(60, Math.floor(caixa.clientHeight / C));
    if (l === L && a === A) return;
    for (const c of ciscos) { c.x += (l - L) / 2; c.y += (a - A) / 2; }
    L = tela.width = l; A = tela.height = a; R = Math.min(L * 0.225, A * 0.26);
    desenhar();
  });
  tamanho.observe(caixa); visto.observe(tela);

  botao.addEventListener("click", comecar);
  tela.addEventListener("pointerdown", (e) => {
    if (estado !== "jogo") return;
    const q = tela.getBoundingClientRect(), x = ((e.clientX - q.left) / q.width) * L, y = ((e.clientY - q.top) / q.height) * A;
    const c = ciscos.map((n) => ({ n, d: Math.hypot(n.x - x, n.y - y) })).sort((a, b) => a.d - b.d)[0];
    if (c && c.d < 36 / C) tirar(c.n);
  });
  tela.addEventListener("click", (e) => e.stopPropagation());        /* sem a onda de luz do resto da página */
  tela.addEventListener("keydown", (e) => {
    if (estado !== "jogo" || (e.key !== " " && e.key !== "Enter")) return;
    e.preventDefault();
    const c = ciscos.slice().sort((a, b) => longe(a) - longe(b))[0];
    if (c && pausa <= 0) { tirar(c); pausa = 0.45; }
  });
  addEventListener("idioma", () => { if (estado === "jogo") { aviso.textContent = tr("Toque nos ciscos antes que eles cheguem ao olho."); placar(); } else textos(); });
  textos();

  /* marca no menu a parte que está na tela */
  const links = [...document.querySelectorAll(".links a")];
  const partes = new IntersectionObserver((es) => {
    for (const e of es) links.find((a) => a.hash === "#" + e.target.id)?.setAttribute("aria-current", e.isIntersecting);
  }, { rootMargin: "-50% 0px -49% 0px" });
  for (const a of links) partes.observe(document.querySelector(a.hash));
})();
