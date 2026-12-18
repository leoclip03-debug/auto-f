export type VfxId = 'muzzle' | 'teleport' | 'impact' | 'explosion' | 'aura';

export interface VfxDef {
  id: VfxId;
  label: string;
  hint: string;
  /** Duración en segundos; Infinity = continuo tras activarse. */
  duration: number;
}

export const VFX_EFFECTS: VfxDef[] = [
  { id: 'muzzle', label: 'Fogonazo de Disparo', hint: 'Destello, casquillos y luz cálida · 0.15 s', duration: 0.15 },
  { id: 'teleport', label: 'Teletransportación Sci-Fi', hint: 'Vórtice, rayos y onda expansiva · 1 s', duration: 1 },
  { id: 'impact', label: 'Impacto Cinemático', hint: 'Partículas, humo y golpe de zoom · 0.6 s', duration: 0.6 },
  { id: 'explosion', label: 'Explosión de Fuego y Humo', hint: 'Bola de fuego, chispas y sacudida · 1.2 s', duration: 1.2 },
  { id: 'aura', label: 'Aura de Energía / Poder', hint: 'Rayos y llamas continuos en el punto', duration: Infinity },
];

export interface VfxMark {
  id: number;
  vfx: VfxId;
  /** Coordenadas en píxeles del canvas. */
  x: number;
  y: number;
  /** Segundo del video donde se activa. */
  time: number;
}

export function vfxLabel(id: VfxId): string {
  return VFX_EFFECTS.find((v) => v.id === id)?.label ?? id;
}

export function vfxColor(id: VfxId): string {
  switch (id) {
    case 'muzzle':
      return '#fbbf24';
    case 'teleport':
      return '#a855f7';
    case 'impact':
      return '#ef4444';
    case 'explosion':
      return '#f97316';
    case 'aura':
      return '#22d3ee';
  }
}

/* ---------- Utilidades deterministas ---------- */

function fract(x: number): number {
  return x - Math.floor(x);
}

/** Ruido determinista: mismo valor para la misma semilla (ideal para exportar). */
function rnd(seed: number): number {
  return fract(Math.sin(seed * 127.1 + 311.7) * 43758.5453);
}

function boltPath(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  segs: number,
  jitter: number,
  seed: number,
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len;
  const py = dx / len;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const off = (rnd(seed + i) - 0.5) * 2 * jitter;
    ctx.lineTo(x0 + dx * t + px * off, y0 + dy * t + py * off);
  }
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

/* ---------- Efectos individuales ---------- */

function drawMuzzle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  e: number,
  w: number,
  h: number,
): void {
  const fade = 1 - e / 0.15;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(x, y);
  // Lenguas de fuego del fogonazo
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3 + e * 4;
    const len = 26 + rnd(i * 7) * 32;
    const wdt = 7 + 10 * fade;
    const g = ctx.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
    g.addColorStop(0, `rgba(255,250,220,${0.95 * fade})`);
    g.addColorStop(0.5, `rgba(255,180,60,${0.8 * fade})`);
    g.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * len - Math.sin(a) * wdt, Math.sin(a) * len + Math.cos(a) * wdt);
    ctx.lineTo(Math.cos(a) * len + Math.sin(a) * wdt, Math.sin(a) * len - Math.cos(a) * wdt);
    ctx.closePath();
    ctx.fill();
  }
  // Núcleo incandescente
  const cr = 30 + 26 * fade;
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, cr);
  core.addColorStop(0, `rgba(255,255,240,${fade})`);
  core.addColorStop(0.4, `rgba(255,200,80,${0.8 * fade})`);
  core.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, cr, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2 casquillos dorados girando con gravedad
  for (let i = 0; i < 2; i++) {
    const dir = i === 0 ? 1 : -1;
    const vx = dir * (90 + rnd(i * 13) * 50);
    const vy = -230 - rnd(i * 29) * 60;
    const cx = x + vx * e;
    const cy = y + vy * e + 0.5 * 1900 * e * e;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(dir * e * 16);
    ctx.fillStyle = `rgba(224,179,80,${fade})`;
    ctx.fillRect(-3, -5, 6, 10);
    ctx.fillStyle = `rgba(255,230,150,${0.7 * fade})`;
    ctx.fillRect(-3, -5, 6, 3);
    ctx.restore();
  }

  // Resplandor cálido sobre todo el cuadro (luz del fuego en el rostro)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const glow = ctx.createRadialGradient(x, y, 0, x, y, Math.max(w, h) * 0.95);
  glow.addColorStop(0, `rgba(255,170,60,${0.5 * fade})`);
  glow.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawTeleport(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  e: number,
  w: number,
  h: number,
): void {
  void w;
  void h;
  const alpha = e < 0.15 ? e / 0.15 : e > 0.85 ? (1 - e) / 0.15 : 1;
  const seedBase = Math.floor(e * 30);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Vórtice de anillos giratorios
  for (let ring = 0; ring < 3; ring++) {
    const rr = 24 + ring * 18 + Math.sin(e * 10 + ring) * 6;
    ctx.strokeStyle =
      ring % 2 ? `rgba(168,85,247,${0.8 * alpha})` : `rgba(59,130,246,${0.8 * alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y, rr, rr * 0.72, e * 7 + ring, 0, Math.PI * 1.4);
    ctx.stroke();
  }

  // Rayos eléctricos
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const a = rnd(seedBase * 9 + i) * Math.PI * 2;
    const len = 60 + rnd(seedBase * 7 + i * 3) * 60;
    ctx.strokeStyle = `rgba(150,200,255,${0.85 * alpha})`;
    boltPath(ctx, x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, 6, 14, seedBase * 31 + i);
  }

  // Destello cegador central
  if (e < 0.35) {
    const fa = 1 - e / 0.35;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 70);
    g.addColorStop(0, `rgba(255,255,255,${0.95 * fa * alpha})`);
    g.addColorStop(0.5, `rgba(170,170,255,${0.6 * fa * alpha})`);
    g.addColorStop(1, 'rgba(120,80,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 70, 0, Math.PI * 2);
    ctx.fill();
  }

  // Onda expansiva
  const wr = 20 + e * 280;
  ctx.strokeStyle = `rgba(140,180,255,${(1 - e) * 0.7})`;
  ctx.lineWidth = 3 + 4 * (1 - e);
  ctx.beginPath();
  ctx.ellipse(x, y, wr, wr * 0.6, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Chispas ascendentes
  for (let i = 0; i < 18; i++) {
    const sx = x + (rnd(i * 3.7) - 0.5) * 80;
    const sy = y - e * (140 + rnd(i * 9.1) * 200);
    ctx.fillStyle = `rgba(185,145,255,${alpha * (1 - e)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawImpact(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  e: number,
  w: number,
  h: number,
): void {
  void w;
  void h;
  const fade = 1 - e / 0.6;

  // Partículas oscuras / carmesí con gravedad
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rnd(i) * 0.5;
    const sp = 160 + rnd(i * 3.3) * 280;
    const px = x + Math.cos(a) * sp * e;
    const py = y + Math.sin(a) * sp * e * 0.8 + 0.5 * 1300 * e * e;
    ctx.fillStyle = i % 3 !== 0 ? `rgba(190,30,40,${fade})` : `rgba(30,28,30,${fade})`;
    ctx.beginPath();
    ctx.arc(px, py, 2 + rnd(i * 7.7) * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Humo
  for (let i = 0; i < 8; i++) {
    const px = x + (rnd(i * 11) - 0.5) * 50 + Math.sin(i * 2) * 20 * e;
    const py = y - e * (40 + rnd(i * 5) * 50);
    const r = 18 + e * 60;
    const g = ctx.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, `rgba(70,60,60,${0.4 * fade})`);
    g.addColorStop(1, 'rgba(40,35,35,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawExplosion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  e: number,
  w: number,
  h: number,
): void {
  const fade = Math.max(0, 1 - e / 1.2);
  const growth = Math.min(1, e / 0.35);
  const fr = 30 + 170 * (1 - Math.pow(1 - growth, 2));

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // Bola de fuego expansiva
  const early = e < 0.5 ? 1 - e / 0.5 : 0;
  const core = ctx.createRadialGradient(x, y, 0, x, y, fr);
  core.addColorStop(0, `rgba(255,255,230,${0.95 * Math.max(early, 0.15 * fade)})`);
  core.addColorStop(0.35, `rgba(255,190,60,${0.85 * fade})`);
  core.addColorStop(0.7, `rgba(255,90,25,${0.6 * fade})`);
  core.addColorStop(1, 'rgba(120,20,10,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, fr, 0, Math.PI * 2);
  ctx.fill();

  // Chispas incandescentes con gravedad
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2 + rnd(i * 1.7);
    const sp = 220 + rnd(i * 5.1) * 380;
    const px = x + Math.cos(a) * sp * e;
    const py = y + Math.sin(a) * sp * e + 0.5 * 900 * e * e;
    ctx.fillStyle = `rgba(255,${(150 + rnd(i) * 80) | 0},60,${fade})`;
    ctx.beginPath();
    ctx.arc(px, py, 1.5 + rnd(i * 3) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Humo denso que sube
  for (let i = 0; i < 10; i++) {
    const px = x + (rnd(i * 13) - 0.5) * 90;
    const py = y - e * (70 + rnd(i * 17) * 90);
    const r = 25 + e * 95;
    const g = ctx.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, `rgba(55,48,45,${0.45 * fade})`);
    g.addColorStop(1, 'rgba(30,26,24,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Iluminación cálida de la escena
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const glow = ctx.createRadialGradient(x, y, 0, x, y, Math.max(w, h) * 0.9);
  glow.addColorStop(0, `rgba(255,160,50,${0.45 * fade})`);
  glow.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawAura(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const seedBase = Math.floor(t * 20);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Resplandor pulsante
  const pulse = 1 + 0.15 * Math.sin(t * 4);
  const g = ctx.createRadialGradient(x, y, 0, x, y, 90 * pulse);
  g.addColorStop(0, 'rgba(140,90,255,0.30)');
  g.addColorStop(0.7, 'rgba(60,120,255,0.12)');
  g.addColorStop(1, 'rgba(34,211,238,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 90 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Rayos eléctricos orbitando
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const a = t * 2.2 + i * (Math.PI / 2) + Math.sin(t * 7 + i) * 0.4;
    const len = 45 + Math.sin(t * 9 + i * 2) * 18;
    ctx.strokeStyle = `rgba(150,200,255,${0.55 + 0.3 * Math.abs(Math.sin(t * 11 + i))})`;
    boltPath(
      ctx,
      x + Math.cos(a) * 20,
      y + Math.sin(a) * 20,
      x + Math.cos(a) * len,
      y + Math.sin(a) * len,
      5,
      10,
      seedBase * 17 + i,
    );
  }

  // Llamas de energía
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.8;
    const bx = x + Math.cos(a) * 55;
    const by = y + Math.sin(a) * 44;
    const fh = 18 + 10 * Math.abs(Math.sin(t * 5 + i * 1.3));
    const fg = ctx.createLinearGradient(bx, by, bx, by - fh);
    fg.addColorStop(0, i % 2 ? 'rgba(168,85,247,0.8)' : 'rgba(34,211,238,0.8)');
    fg.addColorStop(1, 'rgba(168,85,247,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(bx - 5, by);
    ctx.quadraticCurveTo(bx, by - fh * 1.6, bx + 5, by);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/* ---------- API del motor ---------- */

export interface VfxFrame {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  marks: VfxMark[];
  videoTime: number;
}

/** Dibuja todas las marcas VFX activas para el segundo actual del video. */
export function drawVfxMarks(frame: VfxFrame): void {
  const { ctx, width, height, marks, videoTime } = frame;
  for (const m of marks) {
    const e = videoTime - m.time;
    if (e < 0) continue;
    switch (m.vfx) {
      case 'muzzle':
        if (e <= 0.15) drawMuzzle(ctx, m.x, m.y, e, width, height);
        break;
      case 'teleport':
        if (e <= 1) drawTeleport(ctx, m.x, m.y, e, width, height);
        break;
      case 'impact':
        if (e <= 0.6) drawImpact(ctx, m.x, m.y, e, width, height);
        break;
      case 'explosion':
        if (e <= 1.2) drawExplosion(ctx, m.x, m.y, e, width, height);
        break;
      case 'aura':
        drawAura(ctx, m.x, m.y, e);
        break;
    }
  }
}

export interface VfxCamera {
  shakeX: number;
  shakeY: number;
  zoom: number;
}

/** Micro-temblor y golpe de zoom que aportan las marcas activas. */
export function getVfxCamera(marks: VfxMark[], videoTime: number): VfxCamera {
  let shakeX = 0;
  let shakeY = 0;
  let zoom = 1;
  for (const m of marks) {
    const e = videoTime - m.time;
    if (e < 0) continue;
    if (m.vfx === 'muzzle' && e < 0.15) {
      const amp = 6 * (1 - e / 0.15);
      shakeX += Math.sin(e * 220) * amp;
      shakeY += Math.cos(e * 190) * amp;
    } else if (m.vfx === 'explosion' && e < 0.55) {
      const amp = 12 * (1 - e / 0.55);
      shakeX += Math.sin(e * 160) * amp;
      shakeY += Math.cos(e * 140) * amp;
    } else if (m.vfx === 'impact' && e < 0.15) {
      zoom *= 1 + 0.09 * (1 - e / 0.15);
    }
  }
  return { shakeX, shakeY, zoom };
}
