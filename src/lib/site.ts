// Site-wide placeholder settings. Edit here – no page code needs to change.
export const site = {
  name: 'Geo Flit',
  email: 'hello@example.com',
  sns: [
    { label: 'X', href: '#' },
    { label: 'Instagram', href: '#' },
    { label: 'pixiv', href: '#' },
  ],
  tools: ['CLIP STUDIO PAINT', 'Photoshop', 'Live2D Cubism'],
  about: {
    ja: 'イラストレーター。キャラクターデザインやLive2D制作を中心に、書籍・ゲーム・広告などの制作に携わっています。',
    en: 'Illustrator based in Japan. Working on character design and Live2D for books, games and advertising.',
  },
  description: {
    ja: 'イラストレーターのポートフォリオサイト',
    en: 'Portfolio of an illustrator',
  },
};

export const nav = [
  { key: 'home', path: '', en: 'HOME', ja: 'ホーム' },
  { key: 'works', path: '/works', en: 'WORKS', ja: 'お仕事' },
  { key: 'illustration', path: '/illustration', en: 'ILLUSTRATION', ja: 'イラスト' },
  { key: 'about', path: '/about', en: 'ABOUT', ja: 'プロフィール' },
] as const;
