import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for procedural texture');
  }
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a 4-lane divided highway asphalt texture with shoulders, median strip,
 * solid edge lines, yellow inner median stripes, and dashed lane dividers.
 * U runs along highway length (X); V runs across road width (Z).
 */
export function createAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 512;
  const H = 1024;
  const [canvas, ctx] = makeCanvas(W, H);

  // Mapping road Z = -21..+21 -> v = 0..1
  const zToY = (z: number) => Math.round(((z + 21) / 42) * H);

  // Base dark slate asphalt
  ctx.fillStyle = '#2b3038';
  ctx.fillRect(0, 0, W, H);

  // Outer emergency shoulders (|z| > 17.0)
  ctx.fillStyle = '#383e48';
  ctx.fillRect(0, 0, W, zToY(-17.0));
  ctx.fillRect(0, zToY(17.0), W, H - zToY(17.0));

  // Dedicated BRT corridor tinted burgundy-red asphalt (-5.5..-2.1 and +2.1..+5.5)
  ctx.fillStyle = '#5c2d31';
  ctx.fillRect(0, zToY(-5.5), W, zToY(-2.1) - zToY(-5.5));
  ctx.fillRect(0, zToY(2.1), W, zToY(5.5) - zToY(2.1));

  // Central BRT median strip (-2.1..+2.1)
  ctx.fillStyle = '#4f5661';
  ctx.fillRect(0, zToY(-2.1), W, zToY(2.1) - zToY(-2.1));

  // Right-hand mandatory heavy truck lanes subtle warmer asphalt tint
  ctx.fillStyle = '#272c34';
  ctx.fillRect(0, zToY(-17.0), W, zToY(-13.3) - zToY(-17.0));
  ctx.fillRect(0, zToY(13.3), W, zToY(17.0) - zToY(13.3));

  // Fine aggregate noise (deterministic pseudo-random)
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 9500; i++) {
    const x = Math.floor(rand() * W);
    const y = Math.floor(rand() * H);
    const v = 32 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.35)`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Outer solid white shoulder edge lines (±17.0)
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, zToY(-17.0) - 2, W, 5);
  ctx.fillRect(0, zToY(17.0) - 2, W, 5);

  // Solid amber/yellow boundary between regular traffic & dedicated BRT lanes (±5.5)
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, zToY(-5.5) - 3, W, 6);
  ctx.fillRect(0, zToY(5.5) - 3, W, 6);

  // Inner BRT curb edge lines (±2.1)
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, zToY(-2.1) - 2, W, 4);
  ctx.fillRect(0, zToY(2.1) - 2, W, 4);

  // Crisp solid amber-white divider separating mandatory heavy truck lane (±13.3)
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, zToY(-13.3) - 2, W, 4);
  ctx.fillRect(0, zToY(13.3) - 2, W, 4);

  // Dashed white lane dividers between fast & mid lanes (±9.65)
  ctx.fillStyle = '#f8fafc';
  for (const lz of [-9.65, 9.65]) {
    const y = zToY(lz) - 2;
    for (let x = 16; x < W; x += 128) {
      ctx.fillRect(x, y, 64, 5);
    }
  }

  // Painted stenciled "BRT" lane marking & "TRUCK" lane chevrons
  ctx.fillStyle = 'rgba(248, 250, 252, 0.55)';
  ctx.font = 'bold 28px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BRT', W * 0.5, zToY(-3.8));
  ctx.fillText('BRT', W * 0.5, zToY(3.8));

  ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
  ctx.font = 'bold 22px "IBM Plex Mono", monospace';
  ctx.fillText('TRUCK', W * 0.25, zToY(-15.2));
  ctx.fillText('TRUCK', W * 0.75, zToY(15.2));

  return finalizeColorTexture(canvas, maxAnisotropy, 16, 1);
}

/**
 * Generates monocrystalline PV solar panel texture with deep navy silicon wafers & silver busbars.
 */
export function createSolarPanelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 512;
  const H = 512;
  const [canvas, ctx] = makeCanvas(W, H);

  // Aluminum inner frame backsheet
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, W, H);

  const cols = 6;
  const rows = 4;
  const pad = 6;
  const cellW = (W - pad * (cols + 1)) / cols;
  const cellH = (H - pad * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = pad + c * (cellW + pad);
      const y = pad + r * (cellH + pad);

      // Subtle variation across silicon wafers
      const grad = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
      const tint = (r + c) % 2 === 0 ? 0 : 8;
      grad.addColorStop(0, `rgb(${12 + tint}, ${35 + tint}, ${78 + tint})`);
      grad.addColorStop(0.5, `rgb(${18 + tint}, ${49 + tint}, ${106 + tint})`);
      grad.addColorStop(1, `rgb(${10 + tint}, ${28 + tint}, ${66 + tint})`);
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, cellW, cellH);

      // Fine horizontal collector fingers
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.25)';
      ctx.lineWidth = 1;
      for (let fy = y + 8; fy < y + cellH - 4; fy += 9) {
        ctx.beginPath();
        ctx.moveTo(x + 2, fy);
        ctx.lineTo(x + cellW - 2, fy);
        ctx.stroke();
      }

      // 3 crisp vertical silver busbars per cell
      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      for (const frac of [0.22, 0.5, 0.78]) {
        ctx.fillRect(x + cellW * frac - 1, y, 2, cellH);
      }
    }
  }

  const tex = finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates warm desert sand/gravel texture with subtle wind ripples.
 */
export function createDesertTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 512;
  const H = 512;
  const [canvas, ctx] = makeCanvas(W, H);

  ctx.fillStyle = '#c4a47c';
  ctx.fillRect(0, 0, W, H);

  // Subtle horizontal wind ripples
  for (let y = 0; y < H; y += 2) {
    const wave = Math.sin((y / H) * Math.PI * 16) * 6;
    ctx.fillStyle = `rgba(165, 132, 96, ${0.06 + (wave + 6) * 0.004})`;
    ctx.fillRect(0, y, W, 2);
  }

  // Pebble / sand micro-specks
  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 8000; i++) {
    const x = Math.floor(rand() * W);
    const y = Math.floor(rand() * H);
    const delta = Math.floor((rand() - 0.5) * 34);
    ctx.fillStyle = `rgb(${194 + delta}, ${160 + delta}, ${118 + delta})`;
    ctx.fillRect(x, y, 2, 2);
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 14, 10);
}

/**
 * Generates the elevated drone inductive charging pad deck texture with "H" helipad & rings.
 */
export function createDronePadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const S = 512;
  const [canvas, ctx] = makeCanvas(S, S);
  const cx = S / 2;
  const cy = S / 2;

  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, 0, S, S);

  // Outer warning chevron ring
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 14;
  ctx.setLineDash([28, 20]);
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Wireless inductive charge coil ring
  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 178, 0, Math.PI * 2);
  ctx.stroke();

  // Inner circle
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 144, 0, Math.PI * 2);
  ctx.stroke();

  // Bold Helipad H
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(cx - 64, cy - 82, 28, 164);
  ctx.fillRect(cx + 36, cy - 82, 28, 164);
  ctx.fillRect(cx - 40, cy - 15, 80, 30);

  // Subtle corner alignment ticks
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 34px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DRONE · 1KM', cx, cy + 122);

  const tex = finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates crisp Arabic KM distance marker highway sign texture.
 */
export function createKmSignTexture(label: string, maxAnisotropy: number): THREE.CanvasTexture {
  const W = 512;
  const H = 220;
  const [canvas, ctx] = makeCanvas(W, H);

  // Classic highway emerald-slate green sign panel
  ctx.fillStyle = '#0f5132';
  ctx.fillRect(0, 0, W, H);

  // Crisp white inner reflective border
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, W - 28, H - 28);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 78px "Cairo", system-ui, sans-serif';
  ctx.fillText(label, W / 2, H * 0.43);

  ctx.fillStyle = '#fcd34d';
  ctx.font = '600 32px "Cairo", system-ui, sans-serif';
  ctx.fillText('شحن · طاقة شمسية · درون', W / 2, H * 0.78);

  const tex = finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates a soft radial dark shadow texture for vehicle & structure contact grounding.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const S = 128;
  const [canvas, ctx] = makeCanvas(S, S);
  const grad = ctx.createRadialGradient(S / 2, S / 2, 8, S / 2, S / 2, S / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates subtle painted concrete texture for Jersey barriers & aprons.
 */
export function createConcreteTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const S = 256;
  const [canvas, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#b6b8bc';
  ctx.fillRect(0, 0, S, S);
  let seed = 8821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 2000; i++) {
    const x = Math.floor(rand() * S);
    const y = Math.floor(rand() * S);
    const v = 165 + Math.floor(rand() * 35);
    ctx.fillStyle = `rgb(${v},${v},${v - 2})`;
    ctx.fillRect(x, y, 2, 2);
  }
  return finalizeColorTexture(canvas, maxAnisotropy, 3, 1);
}

/**
 * Generates a vertical alpha fade texture (bright at top/emitter, 0% transparent at bottom/ground)
 * for smooth non-blown-out street lamp cones, headlight beams, and drone scanning beams.
 */
export function createLightBeamTexture(): THREE.CanvasTexture {
  const W = 64;
  const H = 256;
  const [canvas, ctx] = makeCanvas(W, H);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.45)');
  grad.addColorStop(0.75, 'rgba(255, 255, 255, 0.14)');
  grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp Arabic BRT Passenger Station & Solar Bridge signage.
 */
export function createBrtSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 640;
  const H = 160;
  const [canvas, ctx] = makeCanvas(W, H);

  ctx.fillStyle = '#065f46';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#6ee7b7';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, W - 20, H - 20);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 42px "Cairo", system-ui, sans-serif';
  ctx.fillText('BRT الطريق الدائري — القاهرة الكبرى', W / 2, H * 0.44);

  ctx.fillStyle = '#fde68a';
  ctx.font = '600 24px "Cairo", system-ui, sans-serif';
  ctx.fillText('كوبري مشاة مغطى بألواح الطاقة الشمسية · مصر', W / 2, H * 0.78);

  const tex = finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates soft landscaped grass/turf texture for highway side verges.
 */
export function createLawnTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const S = 256;
  const [canvas, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#4f7a44';
  ctx.fillRect(0, 0, S, S);
  let seed = 7719;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 4000; i++) {
    const x = Math.floor(rand() * S);
    const y = Math.floor(rand() * S);
    const d = Math.floor((rand() - 0.5) * 28);
    ctx.fillStyle = `rgb(${76 + d}, ${120 + d}, ${62 + d})`;
    ctx.fillRect(x, y, 2, 2);
  }
  return finalizeColorTexture(canvas, maxAnisotropy, 22, 2);
}

/**
 * Generates crisp Arabic Railway Passenger Station signage.
 */
export function createTrainSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 640;
  const H = 160;
  const [canvas, ctx] = makeCanvas(W, H);

  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, W - 20, H - 20);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 38px "Cairo", system-ui, sans-serif';
  ctx.fillText('محطة قطار الطريق الدائري — رايح جاى', W / 2, H * 0.44);

  ctx.fillStyle = '#7dd3fc';
  ctx.font = '600 22px "Cairo", system-ui, sans-serif';
  ctx.fillText('مرتبطة بتوربينات الرياح الهوائية وشبكة مصر للطاقة', W / 2, H * 0.78);

  const tex = finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates crisp Arabic Dedicated Emergency Services Hub signage.
 */
export function createEmergencyHubSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 640;
  const H = 160;
  const [canvas, ctx] = makeCanvas(W, H);

  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#fca5a5';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, W - 20, H - 20);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 38px "Cairo", system-ui, sans-serif';
  ctx.fillText('مركز طوارئ الطريق الدائري — مصر', W / 2, H * 0.42);

  ctx.fillStyle = '#fde68a';
  ctx.font = '600 24px "Cairo", system-ui, sans-serif';
  ctx.fillText('الحماية المدنية · الإسعاف المصري · دورية الشرطة', W / 2, H * 0.77);

  const tex = finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates digital LED matrix VMS screen texture for road maintenance schedules & worker safety.
 */
export function createMaintenanceVmsTexture(
  mode: 'idle' | 'active' | 'fire',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const W = 768;
  const H = 256;
  const [canvas, ctx] = makeCanvas(W, H);

  ctx.fillStyle = mode === 'fire' ? '#1c0505' : '#090d14';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let x = 0; x < W; x += 8) ctx.fillRect(x, 0, 1, H);
  for (let y = 0; y < H; y += 8) ctx.fillRect(0, y, W, 1);

  ctx.strokeStyle = mode === 'fire' ? '#ef4444' : mode === 'active' ? '#f97316' : '#f59e0b';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, W - 20, H - 20);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (mode === 'fire') {
    ctx.fillStyle = '#ff4d4f';
    ctx.font = 'bold 42px "Cairo", system-ui, sans-serif';
    ctx.fillText('⛔ إغلاق كامل للطريق الدائري فوراً', W / 2, H * 0.28);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 28px "Cairo", system-ui, sans-serif';
    ctx.fillText('حريق صهريج مواد مشتعلة — التزم بمسافة الأمان', W / 2, H * 0.56);

    ctx.fillStyle = '#fecaca';
    ctx.font = '600 24px "Cairo", system-ui, sans-serif';
    ctx.fillText('توقف تماماً واتبع تعليمات الدرونات والحماية المدنية', W / 2, H * 0.82);
  } else if (mode === 'active') {
    ctx.fillStyle = '#fb923c';
    ctx.font = 'bold 42px "Cairo", system-ui, sans-serif';
    ctx.fillText('⚠ منطقة عمل وصيانة نشطة الآن', W / 2, H * 0.28);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 28px "Cairo", system-ui, sans-serif';
    ctx.fillText('حافظ على سلامة العمال — خفف السرعة 60 كم/س', W / 2, H * 0.56);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 24px "Cairo", system-ui, sans-serif';
    ctx.fillText('تم تأمين الموقع بأقماع وحواجز ولوحة سهم مضيئة', W / 2, H * 0.82);
  } else {
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 42px "Cairo", system-ui, sans-serif';
    ctx.fillText('⚠ شاشة مواعيد صيانة الطريق الدائري', W / 2, H * 0.28);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 29px "Cairo", system-ui, sans-serif';
    ctx.fillText('الصيانة القادمة: الثلاثاء 23:00 — 04:00 ص', W / 2, H * 0.56);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 24px "Cairo", system-ui, sans-serif';
    ctx.fillText('سرعة منطقة الإصلاح: 60 كم/س · أمان العمال أولاً', W / 2, H * 0.82);
  }

  const tex = finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates authentic Egyptian Greater Cairo Ring Road overhead highway directional sign texture.
 */
export function createRingRoadGantryTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 768;
  const H = 200;
  const [canvas, ctx] = makeCanvas(W, H);

  // Classic Egyptian highway royal blue
  ctx.fillStyle = '#0c3b7a';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, W - 24, H - 24);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px "Cairo", system-ui, sans-serif';
  ctx.fillText('الطريق الدائري — القاهرة الكبرى (مصر)', W / 2, H * 0.38);

  ctx.fillStyle = '#fde047';
  ctx.font = '600 28px "Cairo", system-ui, sans-serif';
  ctx.fillText('أهرامات الجيزة ←   ·   محور 26 يوليو   ·   → المعادي / مدينة نصر', W / 2, H * 0.75);

  const tex = finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates realistic warm sandstone/terracotta Egyptian residential facade texture
 * with recessed apartment windows & subtle balcony ledges for the Cairo skyline backdrop.
 */
export function createCairoFacadeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 256;
  const H = 512;
  const [canvas, ctx] = makeCanvas(W, H);

  ctx.fillStyle = '#d4b491';
  ctx.fillRect(0, 0, W, H);

  // Subtle horizontal concrete slab courses
  ctx.fillStyle = 'rgba(130, 96, 66, 0.22)';
  for (let y = 0; y < H; y += 64) {
    ctx.fillRect(0, y, W, 6);
  }

  let seed = 5521;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 4; c++) {
      const wx = 18 + c * 60;
      const wy = 18 + r * 64;
      const lit = rand() > 0.72;
      ctx.fillStyle = lit ? '#fbbf24' : '#2a333f';
      ctx.fillRect(wx, wy, 28, 34);
      // Balcony ledge
      ctx.fillStyle = '#b9936d';
      ctx.fillRect(wx - 4, wy + 34, 36, 6);
    }
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
}


