/*
  TODOS OS TEXTOS DO SITE, TRADUZIDOS.

  A chave é a frase em português, exatamente como está no HTML, no site.js ou no projetos.js.
  Mudou a frase lá? Mude a chave aqui e refaça as traduções. Sem a chave, a frase aparece em português.

  {nome}, {titulo} e {n} são trocados na hora: mantenha iguais em todos os idiomas.
  Nomes próprios (Green Iris Interactive, YouTube, nome dos projetos) não são traduzidos e não entram aqui.

  Este arquivo é público. Texto de projeto censurado não pode entrar, nem traduzido.
*/

/* Código do idioma e o nome dele, escrito nele mesmo, na ordem em que aparecem na lista do site. */
const IDIOMAS = [
  ["en", "English"],
  ["pt-BR", "Português (Brasil)"],
  ["es", "Español"],
  ["ru", "Русский"],
  ["ja", "日本語"],
  ["zh-CN", "简体中文"]
];

/* O idioma em que os textos são escritos: é o das chaves, então não tem tradução abaixo. */
const IDIOMA_ORIGINAL = "pt-BR";

/* O idioma de quem ainda não escolheu nenhum. */
const IDIOMA_PADRAO = "en";

const TRADUCOES = {
  /* ---- topo ---- */
  "Principal": {
    "en": "Main",
    "es": "Principal",
    "ru": "Основная навигация",
    "ja": "メイン",
    "zh-CN": "主导航"
  },
  "Projetos": {
    "en": "Projects",
    "es": "Proyectos",
    "ru": "Проекты",
    "ja": "プロジェクト",
    "zh-CN": "项目"
  },
  "Sobre": {
    "en": "About",
    "es": "Acerca de",
    "ru": "Обо мне",
    "ja": "紹介",
    "zh-CN": "关于"
  },
  "Contato": {
    "en": "Contact",
    "es": "Contacto",
    "ru": "Контакты",
    "ja": "連絡先",
    "zh-CN": "联系"
  },
  "Todos os projetos": {
    "en": "All projects",
    "es": "Todos los proyectos",
    "ru": "Все проекты",
    "ja": "すべてのプロジェクト",
    "zh-CN": "所有项目"
  },
  "Idioma": {
    "en": "Language",
    "es": "Idioma",
    "ru": "Язык",
    "ja": "言語",
    "zh-CN": "语言"
  },
  "Ligar o som": {
    "en": "Turn sound on",
    "es": "Activar el sonido",
    "ru": "Включить звук",
    "ja": "サウンドをオンにする",
    "zh-CN": "开启声音"
  },
  "Desligar o som": {
    "en": "Turn sound off",
    "es": "Desactivar el sonido",
    "ru": "Выключить звук",
    "ja": "サウンドをオフにする",
    "zh-CN": "关闭声音"
  },
  "Mudar para o modo claro": {
    "en": "Switch to light mode",
    "es": "Cambiar al modo claro",
    "ru": "Включить светлую тему",
    "ja": "ライトモードに切り替える",
    "zh-CN": "切换到浅色模式"
  },
  "Mudar para o modo escuro": {
    "en": "Switch to dark mode",
    "es": "Cambiar al modo oscuro",
    "ru": "Включить тёмную тему",
    "ja": "ダークモードに切り替える",
    "zh-CN": "切换到深色模式"
  },

  /* ---- abertura ---- */
  "Todos os meus projetos solo, num lugar só.": {
    "en": "All my solo projects, in one place.",
    "es": "Todos mis proyectos en solitario, en un solo lugar.",
    "ru": "Все мои личные проекты\u00a0— в одном месте.",
    "ja": "個人制作のプロジェクトを、すべてここに。",
    "zh-CN": "我的所有个人项目，尽在一处。"
  },
  "Ver projetos": {
    "en": "See projects",
    "es": "Ver proyectos",
    "ru": "Смотреть проекты",
    "ja": "プロジェクトを見る",
    "zh-CN": "查看项目"
  },
  "Não pisque.": {
    "en": "Don't blink.",
    "es": "No parpadees.",
    "ru": "Не моргай.",
    "ja": "瞬きするな。",
    "zh-CN": "别眨眼。"
  },

  /* ---- minijogo ---- */
  "Jogar": {"en": "Play", "es": "Jugar", "ru": "Играть", "ja": "プレイ", "zh-CN": "试玩"},
  "Tempo": {"en": "Time", "es": "Tiempo", "ru": "Время", "ja": "タイム", "zh-CN": "时间"},
  "Recorde": {"en": "Best", "es": "Récord", "ru": "Рекорд", "ja": "ベスト", "zh-CN": "最高纪录"},
  "Começar": {"en": "Start", "es": "Empezar", "ru": "Начать", "ja": "スタート", "zh-CN": "开始"},
  "De novo": {"en": "Again", "es": "Otra vez", "ru": "Ещё раз", "ja": "もう一度", "zh-CN": "再来一次"},
  "Você piscou.": {"en": "You blinked.", "es": "Parpadeaste.", "ru": "Глаз моргнул.", "ja": "瞬きした。", "zh-CN": "你眨眼了。"},
  "Toque nos ciscos antes que eles cheguem ao olho.": {"en": "Tap the specks before they reach the eye.", "es": "Toca las motas antes de que lleguen al ojo.", "ru": "Нажимайте на соринки, пока они не попали в глаз.", "ja": "ゴミが目に入る前にタップしよう。", "zh-CN": "在灰尘飞进眼睛之前点掉它们。"},

  /* ---- sobre ---- */
  "Green Iris Interactive é a marca que junta tudo o que eu faço por conta própria. Tem jogo, mas não só jogo: se é projeto meu, entra aqui.": {
    "en": "Green Iris Interactive is the brand that brings together everything I make on my own. There are games, but not only games: if it's a project of mine, it belongs here.",
    "es": "Green Iris Interactive es la marca que reúne todo lo que hago por mi cuenta. Hay juegos, pero no solo juegos: si es un proyecto mío, tiene su lugar aquí.",
    "ru": "Green Iris Interactive — это бренд, который объединяет всё, что я делаю самостоятельно. Здесь есть игры, но не только: если это мой проект, ему место здесь.",
    "ja": "Green Iris Interactiveは、私が個人で作っているものすべてをまとめたブランドです。ゲームもありますが、ゲームだけではありません。私のプロジェクトなら、何でもここに並びます。",
    "zh-CN": "Green Iris Interactive 是一个汇集我所有个人创作的品牌。这里有游戏，但不只有游戏：只要是我的项目，都会放在这里。"
  },
  "O que entra na Green Iris": {
    "en": "What belongs in Green Iris",
    "es": "Lo que forma parte de Green Iris",
    "ru": "Что входит в Green Iris",
    "ja": "Green Irisで扱うもの",
    "zh-CN": "Green Iris 包含的内容"
  },
  "Jogos": {
    "en": "Games",
    "es": "Juegos",
    "ru": "Игры",
    "ja": "ゲーム",
    "zh-CN": "游戏"
  },
  "Música": {
    "en": "Music",
    "es": "Música",
    "ru": "Музыка",
    "ja": "音楽",
    "zh-CN": "音乐"
  },
  "Arte e vídeo": {
    "en": "Art and video",
    "es": "Arte y video",
    "ru": "Арт и видео",
    "ja": "アートと映像",
    "zh-CN": "美术与视频"
  },
  "Ferramentas": {
    "en": "Tools",
    "es": "Herramientas",
    "ru": "Инструменты",
    "ja": "ツール",
    "zh-CN": "工具"
  },
  "E o que mais aparecer": {
    "en": "And whatever comes next",
    "es": "Y lo que vaya surgiendo",
    "ru": "И всё, что ещё появится",
    "ja": "そして、これから生まれるもの",
    "zh-CN": "以及之后出现的其他内容"
  },

  /* ---- cartões e página de projeto ---- */
  "{nome}, em breve": {
    "en": "{nome}, coming soon",
    "es": "{nome}, próximamente",
    "ru": "{nome}, скоро",
    "ja": "{nome}（近日公開）",
    "zh-CN": "{nome}，即将推出"
  },
  "As outras informações deste projeto estão censuradas.": {
    "en": "All other information about this project is redacted.",
    "es": "El resto de la información de este proyecto está censurada.",
    "ru": "Остальная информация об этом проекте засекречена.",
    "ja": "このプロジェクトのその他の情報は伏せられています。",
    "zh-CN": "该项目的其他信息已被隐去。"
  },
  "Projeto": {
    "en": "Project",
    "es": "Proyecto",
    "ru": "Проект",
    "ja": "プロジェクト",
    "zh-CN": "项目"
  },
  "Projeto não encontrado": {
    "en": "Project not found",
    "es": "Proyecto no encontrado",
    "ru": "Проект не найден",
    "ja": "プロジェクトが見つかりません",
    "zh-CN": "未找到项目"
  },
  "Esse endereço não leva a nenhum projeto. Volte para a lista e escolha outro.": {
    "en": "This address doesn't lead to any project. Go back to the list and pick another one.",
    "es": "Esta dirección no lleva a ningún proyecto. Vuelve a la lista y elige otro.",
    "ru": "По этому адресу нет проекта. Вернитесь к списку и выберите другой.",
    "ja": "このアドレスに該当するプロジェクトはありません。一覧に戻って別のプロジェクトを選んでください。",
    "zh-CN": "该地址没有对应的项目。请返回列表，选择其他项目。"
  },
  "Trailer de {titulo}": {
    "en": "{titulo} trailer",
    "es": "Tráiler de {titulo}",
    "ru": "Трейлер {titulo}",
    "ja": "{titulo}のトレーラー",
    "zh-CN": "{titulo} 预告片"
  },
  "Imagem {n} de {titulo}": {
    "en": "{titulo}, image {n}",
    "es": "Imagen {n} de {titulo}",
    "ru": "{titulo}, изображение {n}",
    "ja": "{titulo}の画像{n}",
    "zh-CN": "{titulo} 图片 {n}"
  }
};
