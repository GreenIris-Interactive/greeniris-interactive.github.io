/*
  A caverna da Green Iris, em dithering. A logo mora no fundo do túnel e ilumina a pedra.
  Precisa do pintarIris (arquivo do olho em dithering), carregado antes.

  const m = criarMistura(canvas);
  m.medir(largura, altura);
  m.quadro({ dt, t, mx, my, px, py });      mx e my vão de -1 a 1; px e py em pixels
  m.explodir(px, py);                       solta uma onda de luz e a pupila dilata

  Para viajar pelo túnel (o site usa na rolagem), quadro também aceita:
    zoom      tamanho do olho: 1 normal, maior chega perto até entrar na pupila, 0 sem olho
    avanco    quanto andou no túnel        tunel     0 a 1, acende as luzes do túnel
    calma     0 a 1, troca a pedra por um fundo preto limpo
    nomeSome  0 a 1, apaga o nome          textos    [[x, y, largura, altura]] que precisam de fundo limpo
    claro     true desenha no modo claro: papel no lugar do preto e a luz vira tinta verde

  O mouse é uma lanterna e deixa um rastro de luz. Perto do olho, a pupila dilata.
*/
window.criarMistura = function (tela) {
  const gl = tela.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const compila = (tipo, txt) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, txt); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    return s;
  };
  const RUIDO = `precision highp float;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
  const programa = (nomes, codigo) => {
    const p = gl.createProgram();
    gl.attachShader(p, compila(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(p, compila(gl.FRAGMENT_SHADER, RUIDO + codigo));
    gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    return { p, u: Object.fromEntries(nomes.map((n) => [n, gl.getUniformLocation(p, n)])) };
  };

  /*
    Passo 1, a pedra: um túnel que abre numa câmara e termina numa parede. Na parede há um buraco
    com beirada de rocha, e o olho mora dentro dele. Guarda só luz verde, luz âmbar e distância.
  */
  const pedra = programa(["R", "L", "T", "Z", "E", "LUZ", "RI", "TN"], `
uniform vec2 R, L; uniform float T, Z, E, LUZ, RI, TN;
vec3 A; float RW;
float junta(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
vec2 via(float z){ return vec2(sin(z*.21)*.45+sin(z*.11)*.4,cos(z*.17)*.28); }
float mapa(vec3 p){
  vec3 q=p; q.xy-=via(p.z);
  float n=n3(p*vec3(1.2,.8,1.2))*.85+abs(n3(p*vec3(2.4,1.5,2.4)+7.)-.5)*.85+n3(p*6.3)*.14;
  float est=pow(n3(vec3(p.x*4.6,1.7,p.z*4.6)),7.)*2.4*smoothstep(.35,1.1,abs(q.y));
  float r=1.80+1.5*smoothstep(A.z-3.0,A.z-1.1,p.z)-length(q.xy*vec2(.84,1.));
  float tunel=(r+n*.62-.66-est)*.56;
  /* parede do fundo, lisa só dentro do buraco */
  vec3 w=p-A; float rr=length(w.xy);
  float rel=(n3(vec3(w.xy*1.6,3.))-.5)*.95+abs(n3(vec3(w.xy*3.4,8.))-.5)*.5+(n3(vec3(w.xy*8.,2.))-.5)*.10;
  float parede=(-w.z+.14+rel*smoothstep(RW*1.0,RW*1.75,rr))*.62;
  /* beirada: um anel de pedra irregular, mais pesado em cima */
  float beira=RW*(1.25+.18*(n3(vec3(w.xy*2.4,1.))-.5)), gros=RW*(.11+.17*n3(vec3(w.xy*3.6,5.))+.07*smoothstep(-.3,1.,w.y/RW));
  float anel=(length(vec2(rr-beira,w.z*.8+.03))-gros)*.66;
  return junta(tunel,junta(parede,anel,.16),.22);
}
float fina(vec3 p){ return mapa(p)+n3(p*11.)*.030+n3(p*25.)*.012; }
vec3 normal(vec3 p){ vec2 e=vec2(.014,0.); float d=fina(p); return normalize(vec3(fina(p+e.xyy)-d,fina(p+e.yxy)-d,fina(p+e.yyx)-d)); }
void main(){
  vec2 p=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);
  /* quanto menor o olho na tela, mais longe a parede */
  float zi=Z+min(2.35/RI,24.); A=vec3(via(zi),zi);
  /* a câmera balança devagar e acompanha o mouse: a pedra da frente desliza sobre a do fundo */
  vec3 ro=vec3(via(Z)+vec2(L.x*.22+sin(T*.31)*.03,L.y*.14+sin(T*.43)*.025),Z);
  vec3 fr=normalize(A-ro), di=normalize(cross(vec3(0,1,0),fr)), ci=cross(fr,di);
  RW=RI*length(A-ro)/1.35;
  vec3 rd=normalize(p.x*di+p.y*ci+fr*1.35), lant=normalize(L.x*di*(R.x/min(R.x,R.y))*.9+L.y*ci*.9+fr*1.35);
  float t=.05, d=0.; bool bateu=false;
  for(int i=0;i<100;i++){ d=mapa(ro+rd*t); if(d<.003*t+.001){ bateu=true; break; } t+=d; if(t>14.) break; }
  float verde=0., ambar=0., relevo=0.;
  if(bateu){
    vec3 q=ro+rd*t, n=normal(q); float oc=clamp(mapa(q+n*.20)/.11,0.,1.), gr=.5+.5*n3(q*7.);
    /* o olho é a lâmpada: um pouco à frente da parede, raspando a luz na beirada */
    vec3 v1=A-fr*(RW*.55)-q; float l1=length(v1); v1/=l1;
    verde=(max(0.,dot(n,v1))*3.1/(1.+l1*l1*.55)+pow(max(0.,dot(n,normalize(v1-rd))),26.)*.9/(1.+l1*l1*.5))*LUZ*gr*oc*mix(.22,1.,smoothstep(.25,.85,t/length(A-ro)))+.006*gr*oc;   /* pedra perto da câmera fica no escuro */
    /* luzes do túnel: uma a cada 6 passos, presas na pedra. É o que dá a sensação de andar */
    float passo=floor(q.z/6.+.5), jan=max(0.,1.-abs(q.z/6.-passo)*2.); vec3 lp=vec3(via(passo*6.)+vec2(cos(passo*2.4),sin(passo*2.4))*.75,passo*6.)-q; float lq=dot(lp,lp);
    float la=max(0.,dot(n,normalize(lp)))*3.5*jan/(1.+lq*1.05)*gr*oc*TN*(.82+.18*sin(T*1.1+passo*2.)), quente=step(.5,fract(passo/3.+.1))*step(fract(passo/3.+.1),.9);
    verde+=la*(1.-quente)+gr*oc*.02*TN;
    float foco=smoothstep(.90,.995,dot(rd,lant)); vec3 v2=normalize(ro+ci*.3-q);
    ambar=max(0.,dot(n,v2))*foco*1.25/(1.+t*t*.10)*smoothstep(.2,1.8,t)*gr*oc+la*quente;
    float frente=E*5.2, onda=exp(-abs(t-frente)*4.)*1.2+.4*exp(-max(0.,frente-t)*.8)*step(t,frente);
    relevo=gr*oc*(.12+.88*pow(max(0.,dot(n,normalize(v2+di*.5))),1.4));
    verde+=gr*onda*exp(-E*.85)*(.25+.75*max(0.,dot(n,-rd)))*.45;
    float f=exp(-t*.05); verde*=f; ambar*=f;
  }
  ambar+=pow(max(0.,dot(rd,lant)),40.)*.03;
  float ti=dot(A-ro,fr)/dot(rd,fr);
  gl_FragColor=vec4(sqrt(min(vec2(verde,ambar)/4.,1.)),bateu&&t<ti-.04?1.:0.,relevo);
}`);

  /* Passo 2, o acabamento: junta pedra, contorno, sombra e olho, tudo em dithering */
  const fim = programa(["R", "T", "LUZ", "RI", "P", "G", "F", "ZM", "TN", "SN", "DIM", "CA", "CL"], `
uniform vec2 R; uniform float T, LUZ, RI, ZM, TN, SN, DIM, CA, CL; uniform sampler2D P, G, F;
float acaso(vec2 p){ return fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453); }
/* matriz de Bayer 8x8, a mesma do olho */
float b2(vec2 a){ a=floor(a); return fract(a.x/2.+a.y*a.y*.75); }
float b4(vec2 a){ return b2(.5*a)*.25+b2(a); }
float b8(vec2 a){ return b4(.5*a)*.25+b2(a); }
vec3 tom(float i,bool q){
  return i<.5?vec3(.020,.039,.027):i<1.5?(q?vec3(.373,.204,.063):vec3(.051,.290,.188)):i<2.5?(q?vec3(.753,.478,.149):vec3(.184,.561,.357)):i<3.5?(q?vec3(.941,.784,.471):vec3(.706,.863,.627)):vec3(.941,.957,.933);
}
/* no modo claro, quanto mais luz, mais tinta no papel */
vec3 tinta(float i,bool q){
  return i<.5?vec3(.9412,.9569,.9333):i<1.5?(q?vec3(.914,.804,.596):vec3(.706,.827,.737)):i<2.5?(q?vec3(.800,.545,.180):vec3(.333,.620,.455)):(q?vec3(.580,.345,.086):vec3(.090,.412,.247));
}
void main(){
  vec2 uv=gl_FragCoord.xy/R, p=(gl_FragCoord.xy*2.-R)/min(R.x,R.y); float l=length(p), b=b8(gl_FragCoord.xy);
  /* o campo guarda o calor deixado pela lanterna e pela onda, e a sombra atrás dos textos */
  vec4 cf=texture2D(F,uv); float calor=cf.z*cf.z;
  vec4 luz=texture2D(P,uv); float verde=luz.r*luz.r*4.+calor*luz.a*2.1, ambar=luz.g*luz.g*4.;
  /* ar úmido iluminado pelo olho */
  float ne=n2(p*2.2+vec2(T*.05,-T*.03))*.6+n2(p*5.-T*.04)*.4;
  verde+=.07*ne*(exp(-max(0.,l-RI)*2.4)*LUZ*step(.001,ZM)+.35*TN);
  /* a luz cai com a distância do olho; em tela de pé, cai mais */
  float cai=max(0.,l-RI)/(RI*1.9); verde*=mix(clamp(1.42-RI*.95,.72,1.06)/(1.+cai*cai),1.,ZM<.001?1.:TN);
  /* contorno: uma fresta escura entre o olho e a pedra. Sem o olho, o buraco fica no breu */
  float fresta=ZM<.001?1.:smoothstep(RI*1.01,RI*1.15,l); verde*=.05+.95*fresta; ambar*=.10+.90*fresta;
  /* dentro da pupila: preto limpo, sem pedra nem borda */
  if(CA>.001){ float fora=ZM>1.&&l<RI*.5?0.:1.; verde*=fora*(1.-CA); ambar*=fora*(1.-CA); }
  /* atrás dos textos a pedra escurece, para dar leitura */
  verde*=cf.a; ambar*=cf.a;
  float v=pow(1.-exp(-(verde+ambar)*1.5),1.35)*3.35-.07;
  v=max(0.,v);
  float i=floor(v); if(fract(v)>b) i+=1.;
  bool quente=ambar>verde*1.15+.01; vec3 cor=CL>.5?tinta(min(i,3.),quente):tom(min(i,3.),quente);
  /* o olho, dentro do buraco: recebe a sombra da beirada */
  vec2 cel=(gl_FragCoord.xy-R*.5)/max(ZM,.001)+DIM*.5+.25, ug=cel/DIM;
  vec4 g=ZM>.001&&ug.x>0.&&ug.x<1.&&ug.y>0.&&ug.y<1.?texture2D(G,ug):vec4(0.);
  if(g.a>.1&&(luz.b<.5||(RI>.25&&l<RI*.965))&&!(CL<.5&&CA>.001&&l<RI*.48)){
    vec2 u=p/RI; float lu=length(u);
    float som=smoothstep(.15,1.02,u.y+.16*(n2(u*3.+4.)-.5))*1.15+smoothstep(.70,1.0,lu)*.35;
    som*=smoothstep(.50,.66,lu);                               /* o nome fica limpo */
    bool q=g.r>g.g; float lum=g.g, k=lum>.9?4.:lum>(q?.7:.75)?3.:lum>(q?.4:.45)?2.:lum>.15?1.:0.;
    cor=tom(max(0.,k-floor(som)-(fract(som)>b?1.:0.)),q&&k<4.);
    if(lu<.52&&b<SN) cor=tom(0.,false);                        /* o nome se apaga na entrada */
  }
  /* no claro, a saída da pupila é uma luz que abre do centro para as bordas */
  if(CL>.5&&b<(CA*1.5-length(uv*2.-1.)/1.4143)*2.) cor=tinta(0.,false);
  gl_FragColor=vec4(cor,1.);
}`);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const textura = (filtro) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [["MIN_FILTER", filtro], ["MAG_FILTER", filtro], ["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"]]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl[v]);
    return t;
  };
  const tOlho = textura("NEAREST"), tPedra = textura("LINEAR"), alvoPedra = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, alvoPedra);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tPedra, 0);
  let pw = 1, ph = 1;

  /* o campo */
  const tCampo = textura("LINEAR"), FW = 112;
  let FH = 63, calor, campo;
  let ondas = [], ax = -1, ay = -1, parado = 9;

  let c = 3, gw = 1, gh = 1, D = 1;
  let eco = 99, luz = 0, pupilaPx = 0, nome = true, dilata = 0, perto = 0;

  return {
    get celula() { return c; },
    get pupila() { return pupilaPx; },                             /* raio da pupila na tela, em pixels */
    medir(w, h, simbolo = false) {
      nome = !simbolo;
      let diam = simbolo ? Math.min(w, h) * 0.62 : w > h * 1.05 ? h * 0.38 : w * 0.66;
      /* tela de celular tem pixel fino, então o quadradinho pode ser menor. O nome precisa de 164 quadradinhos */
      c = Math.max((window.devicePixelRatio || 1) >= 2 ? 1.5 : 2, Math.round(diam / 95) / 2);
      if (w > 900) c = Math.max(2, Math.floor(diam / 164));
      diam = Math.max(diam, 164 * c);
      gw = tela.width = Math.ceil(w / c); gh = tela.height = Math.ceil(h / c);
      tela.style.width = gw * c + "px"; tela.style.height = gh * c + "px"; tela.style.imageRendering = "pixelated";
      D = Math.round(diam / c) | 1;
      /* a pedra é calculada em resolução menor; o dithering esconde, e fica leve */
      pw = Math.ceil(gw * 0.66); ph = Math.ceil(gh * 0.66);
      gl.bindTexture(gl.TEXTURE_2D, tPedra);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, pw, ph, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      luz = 0; eco = 99; ondas = []; ax = ay = -1;
      FH = Math.max(16, Math.round((FW * gh) / gw));
      calor = new Float32Array(FW * FH);
      campo = new Uint8Array(FW * FH * 4);
    },
    explodir(px, py) { eco = 0; ondas.push({ x: px / c, y: py / c, r: 0, f: 1 }); if (ondas.length > 4) ondas.shift(); },
    quadro({ dt, t, mx, my, px = -9999, py = -9999, avanco = 0, zoom = 1, tunel = 0, calma = 0, nomeSome = 0, textos = [], claro: modoClaro = false }) {
      eco += dt;
      /* clique: a pupila dilata rápido e volta devagar */
      dilata += (Math.exp(-eco * 1.2) - dilata) * Math.min(1, dt * 10);
      /* as ondas do clique crescem e perdem força */
      const passoOnda = Math.hypot(gw, gh) * 0.72 * dt;
      for (const o of ondas) {
        o.r += passoOnda; o.f = Math.exp(-o.r / (Math.hypot(gw, gh) * 0.42));
      }
      ondas = ondas.filter((o) => o.r < Math.hypot(gw, gh) * 1.1);
      const cx = px / c, cy = py / c, olhar = zoom > 1 ? Math.max(0, 1 - (zoom - 1) * 0.6) : 1;
      /* mouse perto: a pupila dilata aos poucos, até o máximo em cima do olho */
      const raio = (D / 2) * zoom, longe = Math.min(1, Math.max(0, (Math.hypot(cx - gw / 2, cy - gh / 2) / (raio || 1) - 0.5) / 1.7));
      perto += ((px > -9000 ? 1 - longe * longe * (3 - 2 * longe) : 0) * olhar - perto) * Math.min(1, dt * 5);
      let logo = null;
      if (zoom > 0.001) {
        const pupila = Math.max(45 / (D / 2), 0.47 + 0.008 * Math.sin(t * 0.8)) + 0.14 * perto + 0.17 * dilata * (1 - 0.35 * perto);
        pupilaPx = pupila * raio * c;
        logo = new Uint8Array(pintarIris(D, D, { x: D / 2, y: D / 2, r: D / 2, p: pupila, dx: mx * 0.09 * olhar, dy: -my * 0.09 * olhar, semente: "green iris", cor: "verde", nome, bordaBranca: !modoClaro }).buffer);
        luz += (1 - luz) * Math.min(1, dt * 3);
      }

      /* ---- campo da tela inteira ---- */
      const ew = gw / FW, eh = gh / FH;
      parado += dt;
      let bx = cx, by = cy, sxb = 0, syb = 0, toque = 0;
      if (px > -9000 && (Math.abs(cx - ax) > 0.2 || Math.abs(cy - ay) > 0.2)) {
        if (ax >= 0 && parado < 0.4) { sxb = cx - ax; syb = cy - ay; toque = 1; }
        ax = cx; ay = cy; parado = 0;
      }
      if (parado > 3.5) {                                             /* ninguém mexendo: um vaga-lume passeia sozinho */
        bx = gw * (0.5 + 0.43 * Math.sin(t * 0.27 + 1)); by = gh * (0.48 + 0.34 * Math.sin(t * 0.41));
        toque = 0.55;
      }
      const rb = Math.min(gw, gh) * 0.115, rb2 = rb * rb, rapidez = Math.min(1, Math.hypot(sxb, syb) / 9);
      const esfria = Math.exp(-dt / 1.25), px0 = bx - sxb, py0 = by - syb, seg = sxb * sxb + syb * syb || 1;
      const caixas = textos.map(([x, y, w, h]) => [x / c, y / c, (x + w) / c, (y + h) / c]), beiral = 130 / c;
      for (let j = 0, i = 0; j < FH; j++) for (let l = 0; l < FW; l++, i++) {
        const x = (l + 0.5) * ew, y = (j + 0.5) * eh;
        let h = calor[i] * esfria;
        if (toque) {
          /* distância até o risco que o mouse fez neste quadro, para o rastro não falhar */
          const q = Math.max(0, Math.min(1, ((x - px0) * sxb + (y - py0) * syb) / seg)), dx = x - px0 - sxb * q, dy = y - py0 - syb * q, d2 = dx * dx + dy * dy;
          if (d2 < rb2 * 4) {
            const f = Math.exp(-d2 / (rb2 * 0.75));
            h = Math.max(h, f * (toque < 1 ? 0.62 : 0.45 + 0.55 * rapidez));
          }
        }
        for (let w = 0; w < ondas.length; w++) {
          const o = ondas[w], r = Math.hypot(x - o.x, y - o.y), f = Math.exp(-(((r - o.r) / (rb * 0.5)) ** 2)) * (0.25 + 0.75 * o.f);
          h = Math.max(h, f * 0.95);
        }
        calor[i] = h;
        const b = (FH - 1 - j) * FW * 4 + l * 4;                      /* a textura é de baixo para cima */
        campo[b + 2] = h * 255;
        let claro = 1;
        for (const q of caixas) { const fora = Math.max(q[0] - x, x - q[2], q[1] - y, y - q[3], 0) / beiral; if (fora < claro) claro = fora; }
        campo[b + 3] = 255 * (0.16 + 0.84 * claro * claro * (3 - 2 * claro));
      }

      const ri = Math.max(0.098, (D / Math.min(gw, gh)) * zoom), brilho = zoom > 0.001 ? 0.02 + 0.98 * luz : 0;
      /* chegar perto é a câmera que anda: o que falta até a parede do olho (2.35 / ri) diminui, e ela avança a mesma
         distância. Assim o olho e a pedra ficam parados no mundo e as paredes passam pelos lados */
      const andou = zoom > 1 ? 2.35 / (ri / zoom) - 2.35 / ri : 0;
      /* na calma total a pedra não aparece, então nem é calculada */
      if (calma < 0.999) {
      gl.useProgram(pedra.p); gl.bindFramebuffer(gl.FRAMEBUFFER, alvoPedra); gl.viewport(0, 0, pw, ph);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.uniform2f(pedra.u.R, pw, ph); gl.uniform2f(pedra.u.L, mx, my);
      gl.uniform1f(pedra.u.T, t); gl.uniform1f(pedra.u.Z, 20 + avanco + andou); gl.uniform1f(pedra.u.E, eco);
      gl.uniform1f(pedra.u.LUZ, brilho); gl.uniform1f(pedra.u.RI, ri); gl.uniform1f(pedra.u.TN, tunel);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      gl.useProgram(fim.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gw, gh);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tPedra);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tOlho);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      if (logo) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, D, D, 0, gl.RGBA, gl.UNSIGNED_BYTE, logo);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tCampo);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FW, FH, 0, gl.RGBA, gl.UNSIGNED_BYTE, campo);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(fim.u.G, 0); gl.uniform1i(fim.u.P, 1); gl.uniform1i(fim.u.F, 2);
      gl.uniform2f(fim.u.R, gw, gh); gl.uniform1f(fim.u.T, t); gl.uniform1f(fim.u.LUZ, brilho); gl.uniform1f(fim.u.RI, ri);
      gl.uniform1f(fim.u.ZM, zoom); gl.uniform1f(fim.u.TN, tunel); gl.uniform1f(fim.u.SN, nomeSome); gl.uniform1f(fim.u.DIM, D); gl.uniform1f(fim.u.CA, calma); gl.uniform1f(fim.u.CL, modoClaro ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
};
