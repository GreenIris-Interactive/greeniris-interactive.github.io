/*
  A viagem do site, nos modos escuro e claro. A caverna (mistura.js) fica fixa atrás de tudo e a rolagem leva a câmera:
    1. na abertura, rolar aproxima do olho até entrar pela pupila;
    2. dentro da pupila é calmo: fundo limpo (preto no escuro, papel no claro), até o contato. O olho só aparece na abertura;
       os projetos vêm do fundo dela; as faíscas do faiscas.js se abrem com a pupila no fim da entrada, formam uma frase e se recolhem na volta.
  Nas páginas de projeto fica só o fundo calmo.
*/
(function () {
  const raiz = document.documentElement, tela = document.getElementById("cena"), botao = document.getElementById("som");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toque = matchMedia("(pointer: coarse)").matches;
  const escuro = () => raiz.dataset.tema !== "claro";

  /* ---- mouse: é a lanterna ---- */
  const V = { x: -9999, y: -9999 };
  addEventListener("pointermove", (e) => { V.x = e.clientX; V.y = e.clientY; }, { passive: true });

  let m = null;
  try { m = criarMistura(tela); } catch (e) { console.warn("Sem a caverna:", e); }
  if (!m) { tela.remove(); if (botao) botao.remove(); }
  else raiz.classList.add("com-cena");

  /* ---- faíscas: só na página inicial e para quem não pediu menos movimento ---- */
  const faiscas = m && !calmo && window.criarFaiscas ? criarFaiscas(tela) : null;

  const espaco = faiscas && faiscas.temFrase ? 0.9 : 0;                                              /* alturas de tela reservadas para a frase */
  if (espaco) raiz.style.setProperty("--frase", espaco * 100 + "svh");

  /* ---- roteiro: de onde até onde vai cada parte ---- */
  const abertura = document.querySelector(".abertura"), projetos = document.getElementById("projetos");
  const SOBE = toque ? 45 : 0;                  /* metade da sobra de altura no celular: o olho fica no centro da tela */
  if (m) tela.style.top = -SOBE + "px";
  let larg = 0, alt = 0, fimEntrada = 1, textos = [];
  function medir() {
    /* no celular a barra do navegador some ao rolar: sobra um pouco de altura para não abrir um vão */
    const w = raiz.clientWidth, h = innerHeight + (toque ? 90 : 0);
    if (!w || !innerHeight) return;
    if (w !== larg || Math.abs(h - alt) > (toque ? 120 : 4)) { larg = w; alt = h; m.medir(w, h); if (faiscas) faiscas.medir(); }
    const topo = (n) => n.getBoundingClientRect().top + scrollY;
    fimEntrada = abertura ? Math.max(1, topo(projetos) - innerHeight * (0.9 + espaco)) : 0;
    medirVindos();
    textos = [...document.querySelectorAll(".frase, #contato > *, footer p")];
  }
  const suave = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  function roteiro(y) {
    if (abertura && y < fimEntrada) {
      const a = y / fimEntrada;
      return { zoom: Math.exp(a ** 1.35 * Math.log(16)), tunel: 0.4 * suave(0, 0.2, a) * (1 - suave(0.6, 0.8, a)),   /* as luzes do túnel mostram a pedra passando */
        calma: suave(0.80, 0.98, a), nomeSome: suave(0.22, 0.62, a), avanco: 0, a };
    }
    return { zoom: 0, tunel: 0, calma: 1, nomeSome: 0, avanco: 0, a: 1 };
  }

  /* ---- laço ---- */
  const S = { t: 0, mx: 0, my: 0 };
  let ultimo = 0, quadro = 0, y = scrollY;
  function volta(agora) {
    const dt = Math.min(0.05, Math.max(0.001, (agora - ultimo) / 1000)), k = 1 - Math.exp(-dt * 4);
    ultimo = agora;
    if (m && larg) {
      S.t += dt * (calmo ? 0.25 : 1);
      if (V.x > -9000) { S.mx += ((V.x / innerWidth) * 2 - 1 - S.mx) * k; S.my += (1 - (V.y / innerHeight) * 2 - S.my) * k; }
      y += (scrollY - y) * (calmo ? 1 : 1 - Math.exp(-dt * 5));                            /* a câmera chega macio */
      if (Math.abs(scrollY - y) < 0.3) y = scrollY;
      const r = roteiro(y);
      raiz.style.setProperty("--entrada", r.a.toFixed(3));
      const caixas = [];
      for (const n of textos) { const q = n.getBoundingClientRect(); if (q.bottom > -40 && q.top < innerHeight + 40 && q.width) caixas.push([q.left, q.top + SOBE, q.width, q.height]); }
      m.quadro({ ...S, dt, px: V.x, py: V.y + SOBE, textos: caixas, claro: !escuro(), ...r });
      if (faiscas) faiscas.quadro({ dt, y, a: r.a, pupila: m.pupila, calma: r.calma, frase: espaco ? (y - fimEntrada) / (innerHeight * espaco) : 0, claro: !escuro() });
    }
    chegar();
    quadro = requestAnimationFrame(volta);
  }

  /* ---- os projetos vêm do fundo da pupila: nascem pequenos no centro da tela e crescem até o lugar deles ---- */
  const vindos = calmo ? [] : [...document.querySelectorAll("#projetos h2, .projeto")].map((n) => ({ n }));
  function medirVindos() {
    for (const c of vindos) {
      c.x = c.n.offsetWidth / 2; c.y = c.n.offsetHeight / 2; c.topo = 0;
      for (let n = c.n; n; n = n.offsetParent) { c.x += n.offsetLeft; c.topo += n.offsetTop; }
      c.y += c.topo;
    }
    const cartao = vindos.find((c) => c.n.matches(".projeto"));
    vindos.forEach((c, i) => {
      const lado = cartao && c.topo === cartao.topo && c !== cartao;
      c.fim = (c.n.matches("h2") && cartao ? cartao.topo : c.topo) - innerHeight * (lado ? 0.36 : 0.42);   /* lado a lado, o segundo chega um pouco depois */
      c.n.style.zIndex = vindos.length - i;                                                                 /* quem vem depois sai de trás de quem já chegou */
    });
  }
  function chegar() {
    for (const c of vindos) {
      const p = m && c.fim ? Math.min(1, Math.max(0, 1 - (c.fim - y) / (innerHeight * 1.05))) : 1;
      if (p === c.p && (p === 0 || p === 1)) continue;
      c.p = p;
      const s = 1 / (1 + 14 * (1 - p) ** 2), st = c.n.style;                                                /* perspectiva: longe, tudo se junta no centro */
      st.transform = p === 1 ? "" : `translate(${((raiz.clientWidth / 2 - c.x) * (1 - s)).toFixed(1)}px, ${((scrollY + innerHeight / 2 - c.y) * (1 - s)).toFixed(1)}px) scale(${s.toFixed(4)})`;
      st.opacity = p === 1 ? "" : suave(0, 0.3, p).toFixed(3);
      st.visibility = p === 0 ? "hidden" : "";
    }
  }

  /* ---- clique em qualquer lugar: uma onda de luz, e a pupila dilata ---- */
  document.addEventListener("click", (e) => {
    if (e.target.closest("a, button, .idioma, iframe") || String(getSelection())) return;
    if (!calmo) {
      if (m) m.explodir(e.clientX, e.clientY + SOBE);
      dispatchEvent(new CustomEvent("onda", { detail: { x: e.clientX, y: e.clientY } }));
    }
    tocar(`toque-${1 + ((Math.random() * 3) | 0)}`, 0.9);
  });

  /* ---- som: começa desligado ---- */
  let ligado = false, relogio = 0;
  const vozes = new Set();
  function tocar(nome, volume) {
    if (!ligado) return;
    const a = new Audio(`sons/${nome}.mp3`);
    a.volume = volume; vozes.add(a); a.onended = () => vozes.delete(a);
    a.play().catch(() => {});
  }
  window.tocar = tocar;
  /* o ambiente tem 24 s; outro entra 4 s antes do fim, então nunca corta */
  const ambiente = () => { tocar("ambiente", 0.7); relogio = setTimeout(ambiente, 20000); };
  function rotulo() {
    botao.title = ligado ? tr("Desligar o som") : tr("Ligar o som");
    botao.setAttribute("aria-label", botao.title);
  }
  function som(sim) {
    ligado = sim;
    botao.setAttribute("aria-pressed", sim);
    rotulo();
    clearTimeout(relogio);
    if (sim) { tocar("assinatura", 0.9); relogio = setTimeout(ambiente, 1200); }
    else { vozes.forEach((a) => a.pause()); vozes.clear(); }
  }
  if (botao && m) {
    botao.addEventListener("click", () => som(!ligado));
    addEventListener("idioma", rotulo);
    document.addEventListener("visibilitychange", () => { if (document.hidden && ligado) som(false); });
  }
  for (const troca of ["tema", "idioma"]) addEventListener(troca, () => { if (m) setTimeout(medir, 60); });

  if (m) {
    medir();
    let espera = 0;
    const remedir = () => { clearTimeout(espera); espera = setTimeout(medir, 120); };
    addEventListener("resize", remedir); new ResizeObserver(remedir).observe(document.body);
  }
  quadro = requestAnimationFrame((a) => { ultimo = a; volta(a); });
})();
