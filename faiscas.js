/*
  Faíscas dentro da pupila. Só aparecem quando a câmera está entrando nela, e se recolhem na volta.
  Logo depois da entrada, parte delas forma a FRASE do projetos.js e se desfaz antes dos projetos.
  Perto de um projeto elas pegam a cor dele (a "cor" do projetos.js). No modo claro viram pontinhos de tinta no papel.
  Precisa do iris.js (coresDe) e dos cartões já na página. Quem chama quadro() a cada passo é o experiencia.js.
*/
window.criarFaiscas = function (cena) {
  const cartoes = [...document.querySelectorAll(".projeto")].map((n, i) => ({ n, cores: coresDe(PROJETOS[i].cor) }));
  if (!cartoes.length) return null;
  const original = typeof FRASE === "string" ? FRASE : "";        /* sem erro se o navegador ainda tiver o projetos.js antigo */
  let textoFrase = tr(original);
  const tela = document.createElement("canvas"), ctx = tela.getContext("2d"), verde = coresDe("verde");
  tela.className = "faiscas"; tela.setAttribute("aria-hidden", "true");
  cena.after(tela);

  const suave = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const evitar = [...document.querySelectorAll("#projetos h2, .arena, .fala, .tabela, #contato > *, footer p")];
  const TOTAL = innerWidth < 720 ? 120 : 280, PERTO = 0.1, FUNDO = 1;
  const sorte = () => Math.random() * 2 - 1;
  const pontos = Array.from({ length: TOTAL }, () => ({ x: sorte(), y: sorte(), z: PERTO + Math.random() * (FUNDO - PERTO), s: Math.random(), f: Math.random() * 6.28 }));
  let c = 2, L = 0, A = 0, dados, px, antes = 0, tempo = 0, limpo = true;

  /* ---- a frase: cada quadradinho das letras é um ponto ---- */
  let letras = [], caixaFrase = null;
  if (original) {
    const leitor = Object.assign(document.createElement("p"), { className: "so-leitor" });
    leitor.append(trTexto(original));
    document.querySelector(".mergulho").after(leitor);
  }
  function escreverFrase() {
    letras = []; caixaFrase = null;
    if (!textoFrase || !L) return;
    const t = document.createElement("canvas"), x = t.getContext("2d", { willReadFrequently: true });
    const peso = /[^\u0000-\u024f]/.test(textoFrase) ? "bold " : "";                  /* russo, japonês e chinês usam a fonte do sistema */
    const fonte = (k) => { x.font = `${peso}${10 * k}px "Jersey 10", monospace`; };    /* a fonte é de pixel: só múltiplos de 10 ficam nítidos */
    fonte(1);
    let linhas = [textoFrase], larg1 = x.measureText(textoFrase).width;
    let k = Math.max(Math.min(3, Math.floor((L * 0.84) / larg1)), Math.min(8, Math.floor((L * 0.6) / larg1)));   /* frase curta fica grande */
    if (k < 2 && textoFrase.includes(" ")) {                                                                        /* tela estreita: duas linhas */
      const p = textoFrase.split(" "), m = Math.ceil(p.length / 2);
      linhas = [p.slice(0, m).join(" "), p.slice(m).join(" ")];
      k = Math.max(1, Math.min(3, Math.floor((L * 0.88) / Math.max(...linhas.map((l) => x.measureText(l).width)))));
    }
    const alt = 10 * k, B = alt * linhas.length + 4 * k;
    t.width = L; t.height = B; fonte(k); x.textAlign = "center"; x.textBaseline = "top"; x.fillStyle = "#fff";
    linhas.forEach((l, i) => x.fillText(l, Math.round(L / 2), i * alt));
    const d = x.getImageData(0, 0, L, B).data, topo = Math.round((A - B) / 2);
    let x0 = L, x1 = 0;
    for (let j = 0; j < B; j++) for (let i = 0; i < L; i++) if (d[(j * L + i) * 4 + 3] > 127) {
      const g = Math.random() * 6.28, r = 8 + Math.random() ** 2 * 90;
      letras.push({ x: i, y: topo + j, ox: Math.cos(g) * r, oy: Math.sin(g) * r, s: Math.random(), pe: (j % alt) / alt });
      x0 = Math.min(x0, i); x1 = Math.max(x1, i);
    }
    caixaFrase = { left: x0 * c, right: x1 * c, top: topo * c, bottom: (topo + B) * c };
  }
  const prepararFrase = () => document.fonts.load('20px "Jersey 10"', textoFrase || "A").then(escreverFrase, () => {});
  prepararFrase();
  addEventListener("idioma", () => { textoFrase = tr(original); prepararFrase(); });
  /* f vai de 0 a 1 na rolagem: os pontos vêm do fundo, formam a frase, param, e passam por quem olha */
  function pintarFrase(f, claro) {
    const vem = f / 0.36, vai = (f - 0.68) / 0.32;
    for (const p of letras) {
      const falta = 1 - suave(p.s * 0.5, p.s * 0.5 + 0.5, vem), sai = suave(p.s * 0.5, p.s * 0.5 + 0.5, vai);
      if (falta > 0.92 || sai > 0.92) continue;
      const e = sai * 1.5 - falta * 0.55, n = sai + falta;
      const X = Math.round(p.x + (p.x - L / 2) * e + p.ox * n), Y = Math.round(p.y + (p.y - A / 2) * e + p.oy * n);
      if (X < 0 || Y < 0 || X >= L || Y >= A) continue;
      px[Y * L + X] = verde[claro ? (n > 0.5 ? 2 : p.pe > 0.55 ? 1 : 0) : n > 0.6 ? 2 : p.pe > 0.55 || n > 0.2 ? 3 : 4];
    }
  }

  return {
    temFrase: !!textoFrase,
    medir() {
      c = innerWidth < 1100 ? 2 : 3;
      L = Math.ceil(document.documentElement.clientWidth / c); A = Math.ceil(innerHeight / c);
      tela.width = L; tela.height = A; tela.style.width = L * c + "px"; tela.style.height = A * c + "px";
      dados = new ImageData(L, A); px = new Uint32Array(dados.data.buffer);
      escreverFrase();
    },
    /* a: quanto já entrou (0 a 1)   pupila: raio dela na tela, em pixels   calma: 0 a 1, o fundo limpo chegando   frase: 0 a 1, o trecho dela */
    quadro({ dt, y, a, pupila, calma, frase, claro }) {
      tempo += dt;
      const forca = suave(0.6, 0.97, a), w = innerWidth, h = innerHeight, canto = Math.hypot(w, h) / 2;
      const anda = dt * 0.05 + Math.max(-0.05, Math.min(0.05, ((y - antes) / h) * 0.3));   /* rolar desce; voltar sobe */
      antes = y;
      if (forca <= 0) { if (!limpo) { ctx.clearRect(0, 0, L, A); limpo = true; } return; }
      px.fill(0); limpo = false;
      const raio = a < 1 ? pupila * 0.97 : 1e9, abre = Math.min(1, raio / canto);          /* os pontos se abrem com a pupila */
      const caixas = a < 1 ? [] : evitar.map((n) => n.getBoundingClientRect()).filter((q) => q.bottom > 0 && q.top < h);
      if (caixaFrase && frase > 0.05 && frase < 0.95) caixas.push(caixaFrase);
      const lugares = cartoes.map((k) => ({ q: k.n.getBoundingClientRect(), cores: k.cores })).filter(({ q }) => q.bottom > -400 && q.top < h + 400);
      for (const p of pontos) {
        p.z -= anda;
        if (p.z < PERTO) { p.z += FUNDO - PERTO; p.x = sorte(); p.y = sorte(); }
        else if (p.z > FUNDO) { p.z -= FUNDO - PERTO; p.x = sorte(); p.y = sorte(); }
        /* cada ponto acende e apaga aos poucos: no fundo, bem perto e conforme a entrada */
        const luz = Math.min(suave(FUNDO, 0.8, p.z), suave(PERTO, 0.2, p.z), suave(p.s * 0.75, p.s * 0.75 + 0.25, forca));
        if (luz < 0.12) continue;
        const dx = ((p.x + Math.sin(tempo * 0.3 + p.f) * 0.03) / p.z) * w * 0.32 * abre, dy = ((p.y + Math.cos(tempo * 0.23 + p.f) * 0.03) / p.z) * h * 0.32 * abre;
        if (Math.hypot(dx, dy) > raio) continue;
        const X = w / 2 + dx, Y = h / 2 + dy;
        if (caixas.some((q) => X > q.left - 14 && X < q.right + 14 && Y > q.top - 10 && Y < q.bottom + 10)) continue;
        /* quanto mais perto do projeto, mais faíscas com a cor dele */
        let cores = verde, perto = 1e9;
        for (const { q, cores: k } of lugares) {
          const d = Math.hypot(Math.max(q.left - X, X - q.right, 0), Math.max(q.top - Y, Y - q.bottom, 0));
          if (d < perto) { perto = d; cores = d < 120 + p.s * 420 ? k : verde; }
        }
        const v = (1.3 - p.z * 1.1 + Math.sin(tempo * 1.7 + p.f) * 0.2) * luz;
        /* no claro, a luz abre do centro (mistura.js): em cima do papel a faísca vira tinta */
        const papel = claro && calma * 1.5 - Math.hypot(dx / (w / 2), dy / (h / 2)) / 1.4143 > 0.25;
        const cor = cores[papel ? (v > 0.65 ? 2 : 3) : v > 0.75 ? 3 : v > 0.3 ? 2 : 1];
        const lado = Math.max(1, Math.round((p.z < 0.22 ? 3 : p.z < 0.5 ? 2 : 1) * (0.4 + 0.6 * abre))), gx = (X / c) | 0, gy = (Y / c) | 0;
        for (let j = 0; j < lado; j++) for (let i = 0; i < lado; i++) if (gx + i >= 0 && gx + i < L && gy + j >= 0 && gy + j < A) px[(gy + j) * L + gx + i] = cor;
      }
      if (frase > 0 && frase < 1) pintarFrase(frase, claro);
      ctx.putImageData(dados, 0, 0);
    }
  };
};
