import type { Cover, Palette } from './chooseCover';

/*
 * Every cover is a working optical illusion on a 400 × 500 sheet.
 * Parts with class "trick" cause the effect; parts with class "proof" replace them when the reader asks how it works.
 */
interface IllusionSpec {
  name: string;
  claim: string;
  proof?: string;
  draw(palette: Palette, id: string): string;
}

const range = (count: number): number[] => Array.from({ length: count }, (_, i) => i);
const n = (value: number): string => String(Math.round(value * 100) / 100);
const polar = (cx: number, cy: number, r: number, angle: number) => [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
const disc = (cx: number, cy: number, r: number, fill: string) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="${fill}"/>`;
const ringOf = (count: number, cx: number, cy: number, distance: number, r: number, fill: string) =>
  range(count).map((i) => { const [x, y] = polar(cx, cy, distance, (i / count) * 2 * Math.PI); return disc(x, y, r, fill); }).join('');

function drawEbbinghaus({ dark, accent }: Palette): string {
  return `<g class="trick">${ringOf(6, 235, 150, 108, 46, dark)}${ringOf(9, 130, 385, 56, 12, dark)}</g>
    ${disc(235, 150, 36, accent)}${disc(130, 385, 36, accent)}
    <g class="proof" stroke="${dark}" stroke-width="3" fill="none"><path d="M199 150L94 385M271 150L166 385"/></g>`;
}

function drawCafeWall({ dark, light, ground }: Palette): string {
  const shifts = [0, 18, 36, 18];
  const rows = range(10).map((row) =>
    range(7).map((i) => `<rect x="${i * 72 - 72 + shifts[row % 4]}" y="${row * 50}" width="36" height="50" fill="${dark}"/>`).join('')).join('');
  const lines = (color: string, width: number) => `<path d="${range(9).map((i) => `M0 ${(i + 1) * 50}H400`).join('')}" stroke="${color}" stroke-width="${width}"/>`;
  return `<rect width="400" height="500" fill="${light}"/><g class="trick">${rows}</g>${lines(ground, 4)}<g class="proof">${lines(dark, 4)}</g>`;
}

function drawKanizsa({ dark, ground }: Palette): string {
  const corners = [[200, 110], [330, 345], [70, 345]];
  const discs = corners.map(([x, y]) => disc(x, y, 62, dark)).join('');
  return `${discs}<polygon class="trick" points="${corners.map((c) => c.join()).join(' ')}" fill="${ground}"/><g class="proof">${discs}</g>`;
}

function drawArrows({ dark, accent }: Palette): string {
  const fins = (y: number, way: number) =>
    `M${80 + way * 38} ${y - 38}L80 ${y}L${80 + way * 38} ${y + 38}M${320 - way * 38} ${y - 38}L320 ${y}L${320 - way * 38} ${y + 38}`;
  const rows = [90, 197, 304, 411];
  return `<path class="trick" d="${rows.map((y, i) => fins(y, i % 2 ? -1 : 1)).join('')}" fill="none" stroke="${dark}" stroke-width="13"/>
    <path d="${rows.map((y) => `M80 ${y}H320`).join('')}" stroke="${dark}" stroke-width="13"/>
    <path class="proof" d="M80 40V460M320 40V460" stroke="${accent}" stroke-width="4"/>`;
}

function drawContrast({ ground, dark, light }: Palette, id: string): string {
  return `<defs><linearGradient id="${id}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark}"/><stop offset="1" stop-color="${light}"/></linearGradient></defs>
    <rect class="trick" width="400" height="500" fill="url(#${id}-fade)"/>
    <rect class="proof" width="400" height="500" fill="${light}"/>
    <rect x="150" y="60" width="100" height="380" fill="${ground}"/>`;
}

function drawFading({ light, accent, dark, ground }: Palette, id: string): string {
  const blobs = range(8).map((i) => { const [x, y] = polar(200, 250, 135, (i / 8) * 2 * Math.PI); return `<circle cx="${n(x)}" cy="${n(y)}" r="62" fill="url(#${id}-${i % 2 ? 'warm' : 'pale'})"/>`; }).join('');
  const blur = (name: string, color: string) => `<radialGradient id="${id}-${name}"><stop offset="0" stop-color="${color}" stop-opacity=".6"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
  return `<defs>${blur('warm', accent)}${blur('pale', light)}</defs><rect width="400" height="500" fill="${ground}"/>${blobs}
    <path d="M200 238V262M188 250H212" stroke="${dark}" stroke-width="4"/>`;
}

function drawRings({ dark, light, accent }: Palette): string {
  const rings = [52, 92, 132, 172].map((radius, ring) => {
    const count = Math.round(radius / 3.6 / 2) * 2;
    return range(count).map((i) => {
      const angle = (i / count) * 2 * Math.PI;
      const [x, y] = polar(200, 250, radius, angle);
      const tilt = (angle * 180) / Math.PI + (ring % 2 ? 18 : -18);
      return `<rect x="-8" y="-8" width="16" height="16" transform="translate(${n(x)} ${n(y)}) rotate(${n(tilt)})" stroke="${i % 2 ? dark : light}"/>`;
    }).join('');
  }).join('');
  const circles = [52, 92, 132, 172].map((r) => `<circle cx="200" cy="250" r="${r}"/>`).join('');
  return `<g class="trick" fill="none" stroke-width="4">${rings}</g><g class="proof" fill="none" stroke="${accent}" stroke-width="6">${circles}</g>`;
}

function drawTwoFaces({ dark, light, accent }: Palette): string {
  const profile = 'C150 40 158 70 150 105C146 128 146 140 152 152C160 172 178 190 184 206C187 215 176 220 166 223C163 230 172 236 173 243C174 249 167 252 167 256C168 262 173 267 170 275C166 286 160 288 160 298C162 318 158 334 142 346C122 360 104 380 96 500';
  const left = `M0 0H150${profile}H0Z`;
  return `<rect width="400" height="500" fill="${light}"/><path d="${left}" fill="${dark}"/><path d="${left}" fill="${dark}" transform="translate(400) scale(-1 1)"/>
    <g class="proof" fill="none" stroke="${accent}" stroke-width="6"><path d="M96 165Q116 148 134 163M304 165Q284 148 266 163M96 165Q116 178 134 163M304 165Q284 178 266 163"/></g>`;
}

function drawWordLoop({ dark, light, ground }: Palette): string {
  const row = (y: number, offset: number) => range(4).map((i) =>
    `<text x="${i * 96 + 10}" y="${y}" textLength="92" lengthAdjust="spacingAndGlyphs" fill="${Math.floor((i + offset) / 2) % 2 ? light : dark}">${i % 2 ? 'ka' : 'sa'}</text>`).join('');
  const block = (offset: number) => range(6).map((i) => row(76 + i * 79, offset)).join('');
  return `<rect width="400" height="500" fill="${ground}"/><g font-family="'Archivo Variable', Archivo, 'Arial Black', sans-serif" font-weight="900" font-size="72">
    <g class="trick">${block(0)}</g><g class="proof">${block(1)}</g></g>`;
}

export const ILLUSIONS = {
  'two-faces': { name: 'Rubin vazosu', claim: 'Vazo mu, yüz yüze iki kişi mi? İkisini aynı anda göremezsin.', proof: 'Gözler çizilince vazo arka plana düşer.', draw: drawTwoFaces },
  kanizsa: { name: 'Kanizsa üçgeni', claim: 'Ortadaki üçgen çizilmedi. Kenarlarını sen tamamlıyorsun.', proof: 'Daireler tamamlanınca üçgen kaybolur.', draw: drawKanizsa },
  ebbinghaus: { name: 'Ebbinghaus yanılsaması', claim: 'Renkli iki daire aynı boyda.', proof: 'Çevreleri boşalınca fark da kaybolur.', draw: drawEbbinghaus },
  'word-loop': { name: 'Kelime dönüşümü', claim: 'Saka mı yazıyor, kasa mı? Durmadan tekrarla, değişecek.', proof: 'Harfler aynı. Yalnızca hece sınırı kaydı.', draw: drawWordLoop },
  arrows: { name: 'Müller-Lyer yanılsaması', claim: 'Yatay çizgilerin hepsi aynı uzunlukta.', proof: 'Uçlar kalkınca hepsi aynı hizada biter.', draw: drawArrows },
  'cafe-wall': { name: 'Kafe duvarı yanılsaması', claim: 'Yatay çizgilerin hepsi birbirine paralel.', proof: 'Karolar kalkınca eğim de kaybolur.', draw: drawCafeWall },
  fading: { name: 'Troxler solması', claim: 'Ortadaki artıya 20 saniye bak. Çevresindeki lekeler silinmeye başlar.', draw: drawFading },
  contrast: { name: 'Eşzamanlı karşıtlık', claim: 'Ortadaki şerit baştan sona tek renk.', proof: 'Arka plan düzleşince şerit de düzleşir.', draw: drawContrast },
  rings: { name: 'İç içe geçen halkalar', claim: 'Halkalar kesişmiyor. Hepsi kusursuz daire.', proof: 'Karelerin altında dört ayrı daire var.', draw: drawRings },
} satisfies Record<string, IllusionSpec>;

export type Illusion = keyof typeof ILLUSIONS;

export const describeIllusion = (illusion: Illusion): IllusionSpec => ILLUSIONS[illusion];

/** `id` must be unique on the page: gradients are referenced by it. */
export const drawCover = ({ illusion, palette }: Cover, id: string): string =>
  `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="400" height="500" fill="${palette.ground}"/>${ILLUSIONS[illusion].draw(palette, id)}</svg>`;
