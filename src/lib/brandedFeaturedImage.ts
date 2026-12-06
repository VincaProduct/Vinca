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

What to show:
- Visuals that clearly match this article's topic, with a bold headline that sums up the title in 2 to 6 words. Make the headline big, in dark green and white letters with a thick dark outline, easy to read on a small phone screen.
- Our style: a bold, friendly, professional cartoon with clean thick outlines, like our earlier thumbnails. Include our character, a young Indian person with teal-green hair wearing a white T-shirt with a green check-mark logo, black trousers and white sneakers, reacting to the topic (thinking with a hand on the chin, pointing at the headline, or giving a thumbs up).
- 2 to 4 simple props that explain the topic, such as coins, rupee notes, a rising or falling chart, documents, a calendar, a shield, a piggy bank or a map of India.
- Colours that sit well on mint green: greens and teals with small yellow or gold accents.
- Wide landscape layout (16:9), with everything grouped in the middle and some empty space around the edges.

Do NOT include: any logo of a fund house, bank, broker or app; names of mutual fund schemes or stocks; return percentages or promised returns; the words "guaranteed" or "risk-free"; real people or celebrities.`;
};
