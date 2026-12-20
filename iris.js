/*
  Todo o desenho em dithering do site: o olho, o nome, as capas e a faixa do rodapé.
  A técnica é dithering ordenado (matriz de Bayer 8x8) com 5 tons por cor.
*/
(function (global) {
  /* do mais escuro ao mais claro */
  const TONS = {
    verde:   ["#050a07", "#0d4a30", "#2f8f5b", "#b4dca0", "#f0f4ee"],
    ambar:   ["#140a03", "#5f3410", "#c07a26", "#f0c878", "#f7f1e2"],
    azul:    ["#08131c", "#1b3f5c", "#4786ab", "#b9dbe6", "#f0f4ee"],
    violeta: ["#110b22", "#3c2d6c", "#7a68ae", "#cfc0ea", "#f3f0f6"]
  };
  const ANEL = { verde: "ambar", ambar: "verde", azul: "ambar", violeta: "ambar" };

  const rgba = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };
  const PALETA = Object.fromEntries(Object.entries(TONS).map(([k, v]) => [k, v.map(rgba)]));
  const paleta = (cor) => PALETA[cor] || PALETA.verde;

  const BAYER = (() => {
    let m = [[0]];
    while (m.length < 8) {
      const n = m.length;
      m = Array.from({ length: n * 2 }, (_, y) => Array.from({ length: n * 2 }, (_, x) =>
        4 * m[y % n][x % n] + [[0, 2], [3, 1]][y < n ? 0 : 1][x < n ? 0 : 1]));
    }
    return Float32Array.from(m.flat(), (v) => (v + 0.5) / 64);
  })();
  const bayer = (x, y) => BAYER[((y & 7) << 3) | (x & 7)];

  const limita = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const suave = (a, b, v) => { const t = limita((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const tom = (cores, v, b) => {
    const e = limita(v) * 4, i = Math.min(3, e | 0);
    return cores[e - i > b ? i + 1 : i];
  };

  function sorteio(texto) {
    let h = 1779033703;
    for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 3432918353);
    return () => {
      h = (h + 0x6d2b79f5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ruído suave em volta do círculo: dá as fibras, sempre iguais para a mesma semente */
  const N = 2048;
  const guardado = new Map();
  function fibras(semente) {
    if (!guardado.has(semente)) {
      const rnd = sorteio(semente);
      const anel = (pontos) => {
        const p = Array.from({ length: pontos }, rnd);
        return Float32Array.from({ length: N }, (_, i) => {
          const f = (i / N) * pontos, k = f | 0, t = f - k, s = t * t * (3 - 2 * t);
          return p[k] * (1 - s) + p[(k + 1) % pontos] * s - 0.5;
        });
      };
      guardado.set(semente, { grossa: anel(104), fina: anel(230), onda: anel(22) });
    }
    return guardado.get(semente);
  }

  const LETRAS = {
    G: [".####.", "######", "##....", "##.###", "##..##", "##..##", "######", ".####."],
    R: ["#####.", "######", "##..##", "##..##", "#####.", "##.##.", "##..##", "##..##"],
    E: ["######", "######", "##....", "#####.", "#####.", "##....", "######", "######"],
    N: ["##..##", "###.##", "######", "######", "##.###", "##..##", "##..##", "##..##"],
    I: ["##", "##", "##", "##", "##", "##", "##", "##"],
    S: [".#####", "######", "##....", "#####.", ".#####", "....##", "######", "#####."]
  };
  const MINI = {
    I: ["#", "#", "#", "#", "#"],
    N: ["#..#", "##.#", "#.##", "#..#", "#..#"],
    T: ["###", ".#.", ".#.", ".#.", ".#."],
    E: ["###", "#..", "##.", "#..", "###"],
    R: ["###.", "#..#", "###.", "#.#.", "#..#"],
    A: [".##.", "#..#", "####", "#..#", "#..#"],
    C: [".##", "#..", "#..", "#..", ".##"],
    V: ["#...#", "#...#", ".#.#.", ".#.#.", "..#.."]
  };

  function escrever(px, L, A, texto, fonte, cx, topo, escala, vao, cores) {
    const letras = [...texto].map((c) => fonte[c]);
    const larg = letras.reduce((s, l) => s + l[0].length * escala + vao, -vao);
    let x0 = Math.round(cx - larg / 2);
    for (const l of letras) {
      const alt = l.length * escala;
      for (let y = 0; y < alt; y++) for (let x = 0; x < l[0].length * escala; x++) {
        if (l[(y / escala) | 0][(x / escala) | 0] !== "#") continue;
        const X = x0 + x, Y = topo + y;
        if (X < 0 || Y < 0 || X >= L || Y >= A) continue;
        /* o pé das letras grandes vai sumindo em verde */
        px[Y * L + X] = escala > 1 ? tom(cores, 1.08 - 0.42 * (y / alt) ** 1.6, bayer(X, Y)) : cores[3];
      }
      x0 += l[0].length * escala + vao;
    }
  }

  /* Pinta a íris num quadro L x A. Devolve os pixels (RGBA). */
  function pintarIris(L, A, { x: cx, y: cy, r: R, p, dx = 0, dy = 0, semente, cor, nome, bordaBranca }) {
    const px = new Uint32Array(L * A);
    const cores = paleta(cor), quente = paleta(ANEL[cor] || "ambar");
    const { grossa, fina, onda } = fibras(semente);
    const K = N / (Math.PI * 2);
    for (let Y = 0; Y < A; Y++) {
      const y = (Y + 0.5 - cy) / R;
      for (let X = 0; X < L; X++) {
        const x = (X + 0.5 - cx) / R;
        const r = Math.sqrt(x * x + y * y);
        if (r >= 1) continue;
        const b = bayer(X, Y);
        if ((1 - r) / 0.045 < b) continue;
        const ux = x - dx, uy = y - dy;
        const d = Math.sqrt(ux * ux + uy * uy) - p;
        if (d < 0) { px[Y * L + X] = cores[0]; continue; }

        const t = d / (d + 1 - r);                       /* 0 na pupila, 1 na borda */
        const ang = (Math.atan2(uy, ux) + Math.PI) * K;
        const o = onda[ang & (N - 1)];
        const g = grossa[(ang + o * t * 60) & (N - 1)];
        const f = fina[(ang + g * t * 24) & (N - 1)];
        const dist = (t - 0.27 - o * 0.12) / 0.07;

        let v = 0.5
          - 0.55 * suave(0.55, 1, t)
          - 0.38 * (1 - suave(0, 0.12, t))
          + 0.2 * Math.exp(-dist * dist)
          + (g * 0.5 + f * 0.55 + o * 0.16) * suave(0, 0.16, t) * (1 - 0.5 * t)
          - 0.26 * suave(0.15, 0.95, -y)
          + 0.13 * suave(0, 0.8, y);

        if (v > 0.8) v = 0.8 + (v - 0.8) * 0.3;            /* branco puro só no reflexo */

        const hx = (x + 0.45) * 0.72 + (y + 0.47) * 0.72, hy = (y + 0.47) * 0.72 - (x + 0.45) * 0.72;
        const luz = 1 - Math.sqrt((hx * hx) / 0.006 + (hy * hy) / 0.026);
        if (luz > 0) v += luz * 1.5;

        const aro = bordaBranca ? suave(0.915, 0.965, r) : 0;
        if (aro > 0) v = Math.max(v, aro);

        const calor = 0.95 - suave(0.04, 0.36, t + g * 0.25);
        px[Y * L + X] = tom(luz <= 0 && !aro && calor > bayer(X + 3, Y + 5) ? quente : cores, v, b);
      }
    }
    if (nome) {
      const mx = Math.round(cx + dx * R), my = Math.round(cy + dy * R);
      escrever(px, L, A, "GREEN", LETRAS, mx, my - 23, 2, 2, cores);
      escrever(px, L, A, "IRIS", LETRAS, mx, my - 3, 2, 2, cores);
      escrever(px, L, A, "INTERACTIVE", MINI, mx, my + 18, 1, 2, cores);
    }
    return new Uint8ClampedArray(px.buffer);
  }
  global.pintarIris = pintarIris;
  global.coresDe = paleta;
  if (typeof document === "undefined") return;

  const parado = matchMedia("(prefers-reduced-motion: reduce)");
  const mostrar = (canvas, dados, L, A) => canvas.getContext("2d").putImageData(new ImageData(dados, L, A), 0, 0);

  /* Deixa o canvas com quadradinhos de tamanho inteiro e avisa quando a tela muda de tamanho */
  function grade(canvas, celula, pronto) {
    const caixa = canvas.parentElement;
    new ResizeObserver(() => {
      const l = caixa.clientWidth, a = caixa.clientHeight;
      if (!l || !a) return;
      const c = typeof celula === "function" ? celula(l, a) : celula;
      canvas.width = Math.ceil(l / c);
      canvas.height = Math.ceil(a / c);
      canvas.style.width = canvas.width * c + "px";
      canvas.style.height = canvas.height * c + "px";
      pronto(canvas.width, canvas.height);
    }).observe(caixa);
  }

  global.criarIris = function (canvas, { semente, cor = "verde", pupila = 0.47, celula = 4, nome = false, enquadre }) {
    const alvo = { p: pupila, x: 0, y: 0 }, atual = { ...alvo };
    let quadro = 0;
    const desenhar = () => {
      const L = canvas.width, A = canvas.height;
      mostrar(canvas, pintarIris(L, A, { ...enquadre(L, A), p: atual.p, dx: atual.x, dy: atual.y, semente, cor, nome,
        bordaBranca: nome && document.documentElement.dataset.tema !== "claro" }), L, A);
    };
    const passo = () => {
      let mexendo = false;
      for (const k of ["p", "x", "y"]) {
        const d = alvo[k] - atual[k];
        if (Math.abs(d) > 0.0008) { atual[k] += d * 0.11; mexendo = true; } else atual[k] = alvo[k];
      }
      desenhar();
      quadro = mexendo ? requestAnimationFrame(passo) : 0;
    };
    grade(canvas, celula, desenhar);
    if (nome) addEventListener("tema", desenhar);
    return {
      mirar(novo) {
        if (parado.matches) return;
        Object.assign(alvo, novo);
        if (!quadro) quadro = requestAnimationFrame(passo);
      },
      comecarEm(p) { if (!parado.matches) { atual.p = p; this.mirar({}); } }
    };
  };

  /* Cobre uma imagem com a versão dela em dithering, nos tons da cor do projeto */
  global.ditherImagem = function (canvas, img, cor = "verde", celula = (l) => (l < 520 ? 2 : 3)) {
    const cores = paleta(cor);
    let luz = null, quente, quadro = 0, antes = 0, mx = -9999, my = -9999;
    const ondas = [];

    function desenhar() {
      if (!luz) return;
      const L = canvas.width, A = canvas.height, px = new Uint32Array(L * A);
      if (!quente || quente.length !== L * A) quente = new Float32Array(L * A);
      const peso = document.documentElement.dataset.tema === "claro" ? 1 : 1.8;   /* mais escura no modo escuro */
      for (let y = 0, i = 0; y < A; y++) for (let x = 0; x < L; x++, i++) {
        px[i] = tom(cores, luz[i] ** peso * (1 + quente[i] * 0.7) + quente[i] * 0.10, bayer(x, y));
      }
      mostrar(canvas, new Uint8ClampedArray(px.buffer), L, A);
    }
    /* a capa acende perto do mouse e quando a onda do clique passa */
    function passo(agora) {
      const dt = Math.min(0.05, (agora - antes) / 1000 || 0.016), L = canvas.width, A = canvas.height, q = canvas.getBoundingClientRect();
      antes = agora;
      const c = q.width / L, X = (mx - q.left) / c, Y = (my - q.top) / c, rb = 80 / c, esfria = Math.exp(-dt * 2.4), diag = Math.hypot(innerWidth, innerHeight);
      for (const o of ondas) o.r += diag * 0.72 * dt;
      while (ondas.length && ondas[0].r > diag * 1.1) ondas.shift();
      const os = ondas.map((o) => [(o.x - q.left) / c, (o.y - q.top) / c, o.r / c]);
      let vivo = ondas.length > 0;
      for (let y = 0, i = 0; y < A; y++) for (let x = 0; x < L; x++, i++) {
        let h = quente[i] * esfria;
        const d = (x - X) ** 2 + (y - Y) ** 2;
        if (d < rb * rb * 4) h = Math.max(h, Math.exp(-d / (rb * rb * 0.7)));
        for (const o of os) h = Math.max(h, Math.exp(-(((Math.hypot(x - o[0], y - o[1]) - o[2]) * c / 40) ** 2)));
        quente[i] = h < 0.02 ? 0 : h;
        if (quente[i]) vivo = true;
      }
      desenhar();
      quadro = vivo ? requestAnimationFrame(passo) : 0;
    }
    const acordar = () => { if (luz && !quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo); } };
    addEventListener("pointermove", (e) => {
      const q = canvas.getBoundingClientRect(), perto = e.clientX > q.left - 60 && e.clientX < q.right + 60 && e.clientY > q.top - 60 && e.clientY < q.bottom + 60;
      mx = perto ? e.clientX : -9999; my = e.clientY;
      if (perto) acordar();
    }, { passive: true });
    addEventListener("onda", (e) => { const q = canvas.getBoundingClientRect(); if (q.bottom > 0 && q.top < innerHeight) { ondas.push({ ...e.detail, r: 0 }); acordar(); } });

    function ler(L, A) {
      const c = document.createElement("canvas");
      c.width = L; c.height = A;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      const [ox, oy] = getComputedStyle(img).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
      const e = Math.max(L / img.naturalWidth, A / img.naturalHeight);
      const l = img.naturalWidth * e, a = img.naturalHeight * e;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, (L - l) * ox, (A - a) * oy, l, a);
      const d = ctx.getImageData(0, 0, L, A).data;
      luz = new Float32Array(L * A);
      for (let i = 0; i < luz.length; i++) luz[i] = (0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255;
      /* estica o contraste para usar os 5 tons */
      const ordem = Float32Array.from(luz).sort();
      const min = ordem[(ordem.length * 0.02) | 0], max = ordem[(ordem.length * 0.985) | 0] || 1;
      for (let i = 0; i < luz.length; i++) luz[i] = limita((luz[i] - min) / (max - min || 1)) ** 0.85;
    }
    img.decode().then(() => grade(canvas, celula, (L, A) => {
      /* abrindo o index.html direto do disco, o navegador não deixa ler a imagem: fica a original */
      try { ler(L, A); desenhar(); } catch { canvas.remove(); }
    })).catch(() => canvas.remove());

    addEventListener("tema", desenhar);
  };

  /* Faixa que leva do fundo claro ao rodapé escuro, curva como a borda de uma íris */
  global.faixaDither = function (canvas, cor = "verde", celula = 4) {
    const cores = paleta(cor);
    const pintar = (L, A) => {
      /* no claro a faixa escurece até o rodapé; no escuro ela é um brilho verde no preto */
      const claro = document.documentElement.dataset.tema === "claro";
      const tons = claro ? [0, cores[3], cores[2], cores[1], cores[0]] : [0, cores[1], cores[2], cores[1], cores[0]];
      const px = new Uint32Array(L * A);
      for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
        const c = (x / L - 0.5) * 2;
        const v = limita((y / A - 0.42 * c * c) / 0.58), b = bayer(x, y);
        if (v > 0) px[y * L + x] = tom(tons, v, b);
      }
      mostrar(canvas, new Uint8ClampedArray(px.buffer), L, A);
    };
    grade(canvas, celula, pintar);
    addEventListener("tema", () => pintar(canvas.width, canvas.height));
  };

  /* Cobre a tela com uma cor e dissolve em dithering. Usado na troca de modo. */
  global.dissolverTela = function (cor) {
    if (parado.matches) return;
    const c = 6, tela = document.createElement("canvas");
    const L = (tela.width = Math.ceil(innerWidth / c)), A = (tela.height = Math.ceil(innerHeight / c));
    tela.style.cssText = `position:fixed;left:0;top:0;width:${L * c}px;height:${A * c}px;z-index:9;pointer-events:none`;
    const ctx = tela.getContext("2d");
    ctx.fillStyle = cor;
    ctx.fillRect(0, 0, L, A);
    document.body.append(tela);
    const inicio = performance.now();
    let feito = 0;
    requestAnimationFrame(function passo(agora) {
      const t = (agora - inicio) / 420;
      for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
        const b = bayer(x, y);
        if (b >= feito && b < t) ctx.clearRect(x, y, 1, 1);
      }
      feito = Math.max(feito, t);
      t < 1 ? requestAnimationFrame(passo) : tela.remove();
    });
  };
})(globalThis);
