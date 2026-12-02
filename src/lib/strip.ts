export type FilterMode = 'bw' | 'vintage' | 'warm' | 'none';
export type BorderStyle = 'cream' | 'white' | 'black' | 'film';
export interface StripOptions {
  left: HTMLImageElement[]; right: HTMLImageElement[];
  filter: FilterMode; brightness: number; contrast: number; // 50..150, 100 = neutral
  border: BorderStyle; caption: string; names: [string, string];
  showDate: boolean; stickers: string[]; scale: number;
}
export const STICKERS = ['💗', '⭐', '🌼', '✨', '📷', '🎞️'];
const CELL = 800, PAD = 80, GAP = 16, FOOT = 250;

export const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image(); i.crossOrigin = 'anonymous';
    i.onload = () => res(i); i.onerror = () => rej(new Error('Could not load a photo.')); i.src = src;
  });

function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const r = Math.max(w / img.width, h / img.height); const sw = w / r, sh = h / r;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, w, h);
}

// Pixel-level look so it works in Safari too (ctx.filter is not universally supported).
function applyLook(ctx: CanvasRenderingContext2D, w: number, h: number, mode: FilterMode, brightness: number, contrast: number) {
  const img = ctx.getImageData(0, 0, w, h); const d = img.data; const b = brightness / 100, c = contrast / 100;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], g = d[i + 1], bl = d[i + 2];
    if (mode === 'bw') { const y = 0.299 * r + 0.587 * g + 0.114 * bl; r = g = bl = y; }
    else if (mode === 'vintage') {
      const tr = 0.393 * r + 0.769 * g + 0.189 * bl, tg = 0.349 * r + 0.686 * g + 0.168 * bl, tb = 0.272 * r + 0.534 * g + 0.131 * bl;
      const n = (Math.random() - 0.5) * 16;
      r = tr * 0.88 + 24 + n; g = tg * 0.88 + 20 + n; bl = tb * 0.88 + 14 + n;
    } else if (mode === 'warm') { r *= 1.1; g *= 1.02; bl *= 0.88; }
    d[i] = (r * b - 128) * c + 128; d[i + 1] = (g * b - 128) * c + 128; d[i + 2] = (bl * b - 128) * c + 128;
  }
  ctx.putImageData(img, 0, 0);
}

let displayFont = '';
async function getDisplayFont() {
  if (displayFont) return displayFont;
  const v = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim();
  displayFont = v ? `${v}, Impact, sans-serif` : 'Impact, "Arial Narrow", sans-serif';
  try { await document.fonts.load(`64px ${displayFont}`); } catch { /* fall back */ }
  return displayFont;
}

const THEME: Record<BorderStyle, { bg: string; fg: string }> = {
  cream: { bg: '#F5F1E9', fg: '#111111' }, white: { bg: '#FFFFFF', fg: '#111111' },
  black: { bg: '#111111', fg: '#F5F1E9' }, film: { bg: '#151515', fg: '#F5F1E9' },
};
const SLOTS = [[0.1, 0.07, -0.25], [0.9, 0.29, 0.25], [0.1, 0.5, 0.15], [0.9, 0.7, -0.2], [0.5, 0.94, 0.1], [0.1, 0.88, -0.1]];

export async function renderStrip(o: StripOptions): Promise<HTMLCanvasElement> {
  const k = (n: number) => Math.round(n * o.scale);
  const W = k(PAD * 2 + CELL * 2 + GAP), H = k(PAD + CELL * 4 + GAP * 3 + FOOT);
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Canvas is not supported in this browser.');
  const t = THEME[o.border];
  ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H);
  if (o.border === 'film') {
    ctx.fillStyle = '#F5F1E9';
    for (let y = k(40); y < H - k(40); y += k(110)) { ctx.fillRect(k(26), y, k(28), k(46)); ctx.fillRect(W - k(54), y, k(28), k(46)); }
  }
  // white photo area → thin white separators between cells
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(k(PAD), k(PAD), k(CELL * 2 + GAP), k(CELL * 4 + GAP * 3));
  const cw = k(CELL); const tmp = document.createElement('canvas'); tmp.width = cw; tmp.height = cw;
  const tctx = tmp.getContext('2d', { willReadFrequently: true })!;
  for (let row = 0; row < 4; row++) {
    [o.left[row], o.right[row]].forEach((img, col) => {
      cover(tctx, img, cw, cw);
      applyLook(tctx, cw, cw, o.filter, o.brightness, o.contrast);
      ctx.drawImage(tmp, k(PAD + col * (CELL + GAP)), k(PAD + row * (CELL + GAP)));
    });
  }
  // footer
  const font = await getDisplayFont(); const y0 = k(PAD + CELL * 4 + GAP * 3);
  ctx.fillStyle = t.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `${k(70)}px ${font}`;
  ctx.fillText(`${o.names[0]} + ${o.names[1]}`.toUpperCase(), W / 2, y0 + k(85), W - k(PAD * 2));
  let y = y0 + k(85);
  if (o.caption.trim()) { y += k(62); ctx.font = `italic ${k(36)}px Georgia, serif`; ctx.fillText(o.caption.trim(), W / 2, y, W - k(PAD * 2)); }
  if (o.showDate) {
    y += k(58); ctx.font = `${k(28)}px "Courier New", monospace`; ctx.globalAlpha = 0.7;
    ctx.fillText(new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase(), W / 2, y);
    ctx.globalAlpha = 1;
  }
  // stickers
  o.stickers.forEach((s, i) => {
    const [sx, sy, rot] = SLOTS[i % SLOTS.length];
    ctx.save(); ctx.translate(W * sx, H * sy); ctx.rotate(rot); ctx.font = `${k(150)}px sans-serif`; ctx.fillText(s, 0, 0); ctx.restore();
  });
  return canvas;
}

export const canvasToBlob = (c: HTMLCanvasElement, type: 'image/png' | 'image/jpeg', q = 0.92) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Image export failed.'))), type, q));
