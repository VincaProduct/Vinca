/**
 * Vinca-branded featured images: the writer uploads a background-less
 * illustration (made with the prompt below), and we place it in the centre of
 * the brand background, then save a small WebP. Every article's image then
 * looks the same, whoever writes it, and stays light for page speed.
 *
 * To change the background, replace public/images/featured-background.png
 * (keep it 16:9; the output is the same size as this file).
 */
export const FEATURED_BACKGROUND = '/images/featured-background.png';
const FALLBACK_SIZE = { width: 1280, height: 720 };
const FALLBACK_COLOUR = '#B8F9E3';
/** Space kept clear around the illustration, as a share of the image */
const MARGIN_X = 0.07;
const MARGIN_Y = 0.08;
/** Aim for about this size; quality steps down until it fits */
const TARGET_BYTES = 60 * 1024;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Couldn't read the image ${src}`));
    img.src = src;
  });

const toBlob = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));

/** True when the uploaded image's corners are see-through, i.e. it has no background */
const hasTransparentCorners = (img: HTMLImageElement) => {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d');
  if (!ctx) return true;
  ctx.drawImage(img, 0, 0);
  const pts: [number, number][] = [
    [2, 2],
    [c.width - 3, 2],
    [2, c.height - 3],
    [c.width - 3, c.height - 3],
  ];
  return pts.filter(([x, y]) => ctx.getImageData(x, y, 1, 1).data[3] < 128).length >= 3;
};

/**
 * The part of the image that isn't see-through. ChatGPT's transparent images
 * often have empty space on some sides; trimming it means the visual itself
 * (not its empty space) is what gets centred.
 */
const visibleArea = (img: HTMLImageElement) => {
  const full = { x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight };
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return full;
  ctx.drawImage(img, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      if (data[(y * width + x) * 4 + 3] > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return full;
  const x = Math.max(0, minX - 2), y = Math.max(0, minY - 2);
  return { x, y, w: Math.min(width, maxX + 3) - x, h: Math.min(height, maxY + 3) - y };
};

export type BrandedImageResult = { file: File; transparent: boolean };

/** The uploaded illustration, centred on the Vinca background, as a small WebP */
export const composeOnBrandBackground = async (upload: File): Promise<BrandedImageResult> => {
  const uploadUrl = URL.createObjectURL(upload);
  try {
    const [art, background] = await Promise.all([
      loadImage(uploadUrl),
      loadImage(FEATURED_BACKGROUND).catch(() => null),
    ]);
    const width = background?.naturalWidth || FALLBACK_SIZE.width;
    const height = background?.naturalHeight || FALLBACK_SIZE.height;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { file: upload, transparent: true };

    if (background) ctx.drawImage(background, 0, 0, width, height);
    else {
      ctx.fillStyle = FALLBACK_COLOUR;
      ctx.fillRect(0, 0, width, height);
    }

    // Trim empty see-through edges, then fit inside the margins keeping its
    // shape (small images are enlarged up to 2x) and centre it
    const transparent = hasTransparentCorners(art);
    const area = transparent ? visibleArea(art) : { x: 0, y: 0, w: art.naturalWidth, h: art.naturalHeight };
    const boxW = width * (1 - 2 * MARGIN_X);
    const boxH = height * (1 - 2 * MARGIN_Y);
    const scale = Math.min(boxW / area.w, boxH / area.h, 2);
    const w = Math.round(area.w * scale);
    const h = Math.round(area.h * scale);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(art, area.x, area.y, area.w, area.h, Math.round((width - w) / 2), Math.round((height - h) / 2), w, h);

    let blob: Blob | null = null;
    for (const quality of [0.86, 0.8, 0.72, 0.64]) {
      blob = await toBlob(canvas, quality);
      if (blob && blob.size <= TARGET_BYTES) break;
    }
    if (!blob) return { file: upload, transparent: true };

    const base = upload.name.replace(/\.[^.]+$/, '') || 'featured';
    return { file: new File([blob], `${base}.webp`, { type: 'image/webp' }), transparent };
  } finally {
    URL.revokeObjectURL(uploadUrl);
  }
};

/** The ChatGPT prompt writers copy: our style, the article's title, no background */
export const featuredImagePrompt = (title: string) => {
  const topic = title.trim() || '[your article title]';
  return `Create an image: a professional thumbnail for a financial article from Vinca Wealth, an AMFI-registered mutual fund distributor in India.

Article title: "${topic}"

Important instruction about the background:
We place every thumbnail on our own fixed brand background (a plain mint-green colour), so it looks consistent with all our previous thumbnails. Do NOT create a background. Give only the visual elements on a completely TRANSPARENT background, so we can paste them onto ours. No background colour, no scenery, no frame or border, no shadow box behind the scene. All subjects, text and effects must sit on transparency only. Output a PNG with a transparent background.

Think before you draw:
First work out the ONE core idea of this article: what a reader should understand at a glance. Then choose the single visual idea that explains that idea best, the way a skilled editorial designer would for a respected financial publication. Prefer a specific, meaningful visual (a clear comparison, a simple diagram, a process, a symbol that only fits this topic) over decoration. Use one main visual, plus at most one small supporting element, and only if it adds meaning.

Avoid clichés unless the topic truly needs them: piggy banks, stacks of coins, money bags, plants or trees growing from coins, generic rising arrows or bar charts, rockets, light bulbs, handshakes. If you do use one, it must carry the article's specific point, not just mean "money".

Headline:
- A bold headline that sums up the title in 2 to 6 words, set in clean, strong type. Make it big and easy to read on a small phone screen, in dark green and white, with a subtle dark outline if needed for contrast.
- Spell every word correctly. No other text, apart from very short labels that are part of the visual (for example "SoA" and "Demat").

Style:
- Clean, flat, high-quality editorial illustration with confident shapes and plenty of breathing room. It should feel designed by a professional, not generated.
- NO people or characters of any kind: no cartoon person, mascot, hands or faces.
- No clutter, no glossy 3D, no lens flares, sparkles or glows, no random decorative icons, no stock-photo look, no garbled lettering.
- Colours that sit well on mint green: deep greens and teals, white, and a small touch of gold or yellow as the accent.
- Wide landscape layout (16:9). Keep everything grouped in the centre, with empty space around the edges.

Do NOT include: any logo of a fund house, bank, broker or app; names of mutual fund schemes or stocks; return percentages or promised returns; the words "guaranteed" or "risk-free"; real people or celebrities.`;
};
