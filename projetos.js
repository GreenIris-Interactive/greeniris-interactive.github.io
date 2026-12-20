/*
  ESTE É O ÚNICO ARQUIVO QUE VOCÊ PRECISA MEXER NO DIA A DIA.

  Para adicionar um projeto: copie um bloco { ... }, e troque os textos.
  O primeiro da lista aparece grande no topo.
  Escreva em português e ponha a tradução de cada texto no traducoes.js.

  id         vira o endereço da página: projeto.html?p=meu-jogo (sem espaço nem acento)
  cor        verde, ambar, azul ou violeta (cor da íris desenhada na capa)
  capa       imagem, ex.: "imagens/meu-jogo.png". Vazio = o site desenha uma íris só desse projeto
  links      url vazia ("") aparece como "em breve". Para sumir com o botão, apague a linha
  trailer    link do YouTube, ou vazio
  imagens    prints, ex.: ["imagens/print1.png", "imagens/print2.png"]
  censurado  true = mostra só o nome, com o resto tarjado e sem página

  Tudo que está aqui e na pasta imagens fica público, até o que não aparece na tela.
  Por isso os textos e imagens dos projetos censurados ficam na pasta privado, que não vai para o GitHub.
  Para revelar um projeto: copie o bloco dele de privado/projetos-completo.js e as imagens dele para imagens.
*/

const PROJETOS = [
  { id: "hell", titulo: "H.E.L.L.", cor: "ambar", censurado: true, capa: "imagens/censurado-1.png" },
  { id: "barometric", titulo: "Barometric", cor: "azul", censurado: true, capa: "imagens/censurado-2.png" }
];

/* A frase que aparece dentro da pupila, antes dos projetos. Vazia ("") = sem frase. */
const FRASE = "Não pisque.";

/* Para e-mail use "mailto:voce@exemplo.com". O que estiver aqui fica público. */
const CONTATO = [
  { nome: "YouTube", url: "https://www.youtube.com/@GreenIrisInteractive" },
  { nome: "itch.io", url: "https://greeniris-interactive.itch.io/" }
];
