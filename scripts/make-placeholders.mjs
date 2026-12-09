// Generates placeholder artwork (JPG, rendered from SVG) with varied aspect ratios.
// Replace these with real artwork later: drop files into public/ and point the JSON in src/content/works/ at them.
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const OUT = new URL('../src/assets/images/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const PALETTES = [
  ['#C9D1BE', '#A9B79B', '#E8D9B5', '#5F6F5A'], // sage
  ['#E8CFC6', '#D6A99C', '#F3E6D3', '#8C5F58'], // rose
  ['#BFCAD3', '#93A6B6', '#E9E2D3', '#4E6275'], // slate
  ['#EBD9AC', '#D9B76E', '#F4EBDA', '#8A6A2E'], // ochre
  ['#D5CEDB', '#B3A7C4', '#EFE8E1', '#6A5F80'], // lavender
  ['#E2BFA8', '#C98E70', '#F2E4D4', '#7A4A38'], // terracotta
  ['#BDCFCB', '#8FB0AA', '#EEE8DA', '#3F6460'], // teal
  ['#E0D6C6', '#C4B49C', '#F4EFE6', '#6F6354'], // sand
];

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const f = (n) => n.toFixed(1);

function hills(r, W, H, cols, n, from) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const y0 = H * (from + (i / n) * (1 - from)) ;
    const amp = H * (0.04 + r() * 0.06);
    const ph = r() * 6.28;
    const fr = 0.8 + r() * 1.6;
    let d = `M0 ${f(H)} L0 ${f(y0)}`;
    for (let x = 0; x <= W; x += W / 24) {
      d += ` L${f(x)} ${f(y0 + Math.sin((x / W) * fr * 6.28 + ph) * amp)}`;
    }
    d += ` L${f(W)} ${f(H)} Z`;
    out += `<path d="${d}" fill="${cols[i % cols.length]}" opacity="${f(0.55 + (i / n) * 0.45)}"/>`;
  }
  return out;
}

function compose(style, r, W, H, p) {
  const [a, b, c, d] = p;
  const m = Math.min(W, H);
  let s = `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#bg)"/>`;
  if (style === 'sun') {
    s += `<circle cx="${f(W * (0.3 + r() * 0.4))}" cy="${f(H * (0.28 + r() * 0.15))}" r="${f(m * (0.16 + r() * 0.1))}" fill="${c}" opacity=".95"/>`;
    s += hills(r, W, H, [b, a, d], 4, 0.5);
  } else if (style === 'blobs') {
    for (let i = 0; i < 5; i++) {
      const cx = W * r(), cy = H * r(), rx = m * (0.18 + r() * 0.26), ry = m * (0.16 + r() * 0.26);
      s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${f(r() * 180)} ${f(cx)} ${f(cy)})" fill="${[b, c, d, a][i % 4]}" opacity="${f(0.45 + r() * 0.4)}"/>`;
    }
  } else if (style === 'arch') {
    const n = 3;
    for (let i = 0; i < n; i++) {
      const w = (W * 0.6) / (i + 1.2), x = W / 2 - w / 2, top = H * (0.18 + i * 0.09);
      s += `<path d="M${f(x)} ${f(H)} V${f(top + w / 2)} A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x + w)} ${f(top + w / 2)} V${f(H)} Z" fill="${[b, c, d][i]}" opacity="${f(0.9 - i * 0.12)}"/>`;
    }
    s += `<circle cx="${f(W * (0.2 + r() * 0.6))}" cy="${f(H * 0.14)}" r="${f(m * 0.06)}" fill="${d}" opacity=".8"/>`;
  } else {
    // waves
    const n = 7;
    for (let i = 0; i < n; i++) {
      const y0 = H * (0.1 + (i / n) * 0.9), amp = H * 0.03, ph = r() * 6.28;
      let dd = `M0 ${f(H)} L0 ${f(y0)}`;
      for (let x = 0; x <= W; x += W / 30) dd += ` L${f(x)} ${f(y0 + Math.sin((x / W) * 9.4 + ph) * amp)}`;
      dd += ` L${f(W)} ${f(H)} Z`;
      s += `<path d="${dd}" fill="${[b, c, a, d][i % 4]}" opacity="${f(0.5 + (i / n) * 0.45)}"/>`;
    }
  }
  return s;
}

const STYLES = ['sun', 'blobs', 'arch', 'waves'];

// [file, width, height, label]
const items = [
  // WORKS
  ['w01', 1200, 1600], ['w02a', 1600, 1200], ['w02b', 1200, 1600], ['w02c', 1400, 1400],
  ['w03', 1400, 1400], ['w04', 1200, 1800], ['w05', 1920, 1080],
  ['w06', 1200, 1500], ['w06-v', 1920, 1080],
  ['w07a', 1200, 1500], ['w07b', 1200, 1500],
  ['w08', 2000, 1000], ['w09', 1200, 1600], ['w10', 1400, 1400],
  // ILLUSTRATION / IMAGE
  ['i01', 1200, 1600], ['i02', 1600, 1200], ['i03', 1400, 1400], ['i04a', 1200, 1800], ['i04b', 1200, 1800],
  ['i05', 1920, 1080], ['i06', 1200, 1500], ['i07', 1400, 1400], ['i08', 1200, 1600],
  ['i09', 1600, 1200], ['i10', 1200, 1800],
  // ILLUSTRATION / VIDEO posters
  ['v01', 1920, 1080], ['v02', 1080, 1920], ['v03', 1920, 1080], ['v04', 1920, 1080],
  // ABOUT
  ['about', 1200, 1500],
  // HOME hero (landscape)
  ['hero', 2400, 1350],
];

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
for (const [idx, [name, W, H]] of items.entries()) {
  const r = rng(1000 + idx * 97);
  const p = PALETTES[(idx * 3 + 1) % PALETTES.length];
  const style = STYLES[idx % STYLES.length];
  const g = gcd(W, H);
  const label = `${name.toUpperCase()}  ·  ${W / g}:${H / g}`;
  const play = name.startsWith('v')
    ? `<circle cx="${W / 2}" cy="${H / 2}" r="${Math.min(W, H) * 0.07}" fill="#F7F6F2" opacity=".85"/><path d="M${W / 2 - Math.min(W, H) * 0.022} ${H / 2 - Math.min(W, H) * 0.035} L${W / 2 + Math.min(W, H) * 0.04} ${H / 2} L${W / 2 - Math.min(W, H) * 0.022} ${H / 2 + Math.min(W, H) * 0.035} Z" fill="#262626"/>`
    : '';
  const fs = Math.min(W, H) * 0.022;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${compose(style, r, W, H, p)}<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${idx}"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".09"/></feComponentTransfer></filter><rect width="${W}" height="${H}" filter="url(#g)"/>${play}<text x="${f(fs * 1.6)}" y="${f(H - fs * 1.6)}" font-family="Helvetica, Arial, sans-serif" font-size="${f(fs)}" letter-spacing="${f(fs * 0.18)}" fill="#262626" opacity=".5">${label}</text></svg>\n`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 84 }).toFile(new URL(`${name}.jpg`, OUT).pathname);
}
console.log(`wrote ${items.length} placeholders`);
