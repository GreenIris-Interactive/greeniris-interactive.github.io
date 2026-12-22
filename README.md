<div align="center">

<a href="https://greeniris-interactive.github.io"><img src="imagens/compartilhar.png" alt="Green Iris Interactive" width="100%"></a>

<br>

**Todos os meus projetos solo, num lugar só.**

[**Abrir o site**](https://greeniris-interactive.github.io)

![HTML](https://img.shields.io/badge/HTML-CSS%20%2B%20JavaScript-17693F?style=flat-square&logo=html5&logoColor=white)
![WebGL](https://img.shields.io/badge/WebGL-dithering-2F5A43?style=flat-square&logo=webgl&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub-Pages-0E1712?style=flat-square&logo=githubpages&logoColor=white)

</div>

---

## ▌ Sobre

Este é o site da **Green Iris Interactive**. A página é uma viagem por uma caverna em pixel art: rolar leva a câmera para dentro da íris verde, o mouse funciona como lanterna e o clique solta uma onda de luz.

- Seis idiomas: português, inglês, espanhol, russo, japonês e chinês simplificado
- Modos escuro e claro
- Som opcional, desligado no início
- Versão mais quieta para quem pede menos movimento no sistema
- Sem WebGL, a caverna some e o site continua funcionando

## ▌ Como rodar

O site é HTML, CSS e JavaScript puro, sem framework nem compilação. Com o [Python](https://www.python.org/) instalado:

```sh
git clone https://github.com/GreenIris-Interactive/greeniris-interactive.github.io.git
cd greeniris-interactive.github.io
python -m http.server 8352 --bind 127.0.0.1
```

Depois, abra http://localhost:8352.

## ▌ Arquivos

| Arquivo | Papel |
|---|---|
| `index.html`, `projeto.html` | Páginas |
| `estilo.css` | Visual dos modos escuro e claro |
| `traducoes.js` | Lista de idiomas e todas as frases traduzidas |
| `idiomas.js` | Escolha e troca do idioma |
| `projetos.js` | Dados dos projetos e contato |
| `site.js` | Monta os cartões, o contato e a troca de modo |
| `pisque.js` | Minijogo "Não pisque." e a marca da seção atual no menu |
| `iris.js` | Desenho da íris e dithering das imagens |
| `mistura.js`, `faiscas.js` | A caverna em WebGL e as faíscas |
| `experiencia.js` | Rolagem, câmera, clique e som |
| `imagens/`, `sons/` | Imagens e sons do site |
