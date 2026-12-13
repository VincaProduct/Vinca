import type { Context } from "https://edge.netlify.com";
import { withSecurityHeaders } from "../shared/security-headers.ts";
import { Marked } from "https://esm.sh/marked@11.1.1";
import { postDescription, postPageTitle } from "../../../src/lib/postSeo.ts";
import { organizationSchema } from "../../../src/content/siteInfo.ts";
import { pickRelatedPosts, type RelatedCandidate } from "../../../src/lib/relatedPosts.ts";
import { ARTICLE_DISCLAIMER, EXPERT_VIEWS_NOTE, authorInitials, expertPagePath, isLinkedInUrl, stripTrailingDisclaimer } from "../../../src/content/articleCompliance.ts";
import {
  CTA_SLOT_PATTERN,
  ctaHref,
  placeCtasInMarkdown,
  resolvePostCtas,
  type CtaRow,
  type PlacedCta,
  type PlacementRow,
} from "../../../src/lib/ctas.ts";

/**
 * Server-renders blog pages for every visitor (browsers, search engines and AI
 * crawlers alike): per-page meta tags, JSON-LD and the full article/listing
 * markup inside #root. The React app then takes over using the same data,
 * which is embedded as JSON so it doesn't need to fetch it again.
 */

const SITE = "https://vincawealth.com";
const SUPABASE_URL = "https://xmmyjphoaqazwlifehxs.supabase.co";
// Public anon key (same one the browser app uses)
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhtbXlqcGhvYXFhendsaWZlaHhzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg1MTY4NjMsImV4cCI6MjA2NDA5Mjg2M30.E7O_Q0Zcz0S-6ERl0JE-6SUth-lMLMbzTNGrdhDq_1k";

const ORG_ID = `${SITE}/#organization`;
const WEBSITE_ID = `${SITE}/#website`;
const LOGO = `${SITE}/images/vinca-logo.webp`;
const DEFAULT_IMAGE = `${SITE}/og-image.png`;
const POSTS_PER_PAGE = 12;

const LISTING_TITLE = "Vinca Wealth Blog | Mutual Funds, Investing & Retirement";
const LISTING_DESCRIPTION =
  "Read articles on mutual funds, goal-based investing and retirement from the Vinca Wealth team.";

/** Old addresses that never had a post of their own (still linked or in Google) */
const LEGACY_REDIRECTS: Record<string, string> = {
  "start-sip-early": "benefits-of-starting-sip-early",
};

const RELATED_COLUMNS = "id,title,slug,category,featured_image,published_at,created_at";

// deno-lint-ignore no-explicit-any
type Row = Record<string, any>;

interface TocItem {
  id: string;
  title: string;
  anchor: string;
  level: 1 | 2 | 3;
}

const supabaseGet = (path: string) =>
  fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Accept: "application/json",
    },
  });

const escapeHtml = (text: unknown) =>
  String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

/** JSON that is safe to place inside a <script> tag */
const scriptJson = (data: unknown) =>
  JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(new RegExp(String.fromCharCode(0x2028), "g"), "\\u2028")
    .replace(new RegExp(String.fromCharCode(0x2029), "g"), "\\u2029");

/** Same algorithm as the React app (TOCEditor / BlogContentWithAnchors) */
const generateAnchor = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .trim();

const plainText = (markdownOrHtml: string) =>
  markdownOrHtml
    .replace(/<[^>]+>/g, "")
    .replace(/[*_`~]/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();

/** Resize and convert Supabase Storage images (WebP/AVIF) through Netlify Image CDN */
const optimizedImage = (src: string | null | undefined, width: number) => {
  if (!src) return "";
  if (!src.startsWith(`${SUPABASE_URL}/storage/`)) return src;
  return `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&q=75`;
};

const srcSet = (src: string, widths: number[]) =>
  src.startsWith(`${SUPABASE_URL}/storage/`)
    ? widths.map((w) => `${optimizedImage(src, w)} ${w}w`).join(", ")
    : "";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });

/** Drop the homepage defaults from index.html so each page has a single title, canonical, etc. */
const stripDefaultHead = (html: string) =>
  html
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+name="(description|author|robots|keywords|title)"[\s\S]*?\/?>/gi, "")
    .replace(/<meta\s+property="(og|article):[^"]*"[\s\S]*?\/?>/gi, "")
    .replace(/<meta\s+name="twitter:[^"]*"[\s\S]*?\/?>/gi, "")
    .replace(/<link\s+rel="canonical"[\s\S]*?\/?>/gi, "")
    .replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi, "");

const injectPage = (html: string, head: string, body: string, data: { id: string; value: unknown }) =>
  stripDefaultHead(html)
    .replace("<head>", `<head>\n${head}`)
    .replace(
      '<div id="root"></div>',
      `<script id="${data.id}" type="application/json">${scriptJson(data.value)}</script>\n  <div id="root">${body}</div>`,
    );

// Company details shared with the app and the pages edge function
const organization = organizationSchema();

const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE,
  name: "Vinca Wealth",
  publisher: { "@id": ORG_ID },
  inLanguage: "en-IN",
};

const socialTags = (opts: { type: string; url: string; title: string; description: string; image: string }) => `
    <meta property="og:type" content="${opts.type}">
    <meta property="og:url" content="${opts.url}">
    <meta property="og:title" content="${escapeHtml(opts.title)}">
    <meta property="og:description" content="${escapeHtml(opts.description)}">
    <meta property="og:image" content="${escapeHtml(opts.image)}">
    <meta property="og:image:alt" content="${escapeHtml(opts.title)}">
    <meta property="og:site_name" content="Vinca Wealth">
    <meta property="og:locale" content="en_IN">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:site" content="@vincawealth">
    <meta name="twitter:title" content="${escapeHtml(opts.title)}">
    <meta name="twitter:description" content="${escapeHtml(opts.description)}">
    <meta name="twitter:image" content="${escapeHtml(opts.image)}">`;

const absoluteImage = (src: string | null | undefined) => {
  if (!src) return DEFAULT_IMAGE;
  return src.startsWith("http") ? src : `${SITE}${src.startsWith("/") ? "" : "/"}${src}`;
};

/* ------------------------------------------------------------------------- */
/* Blog post                                                                 */
/* ------------------------------------------------------------------------- */

interface Faq {
  question: string;
  answer: string;
}

const cleanFaqs = (value: unknown): Faq[] =>
  Array.isArray(value)
    ? value
        .map((f) => ({ question: String(f?.question ?? "").trim(), answer: String(f?.answer ?? "").trim() }))
        .filter((f) => f.question && f.answer)
    : [];

/** The post's own FAQs, then the company FAQs unless the post hides them */
const postFaqs = (post: Row): Faq[] => [
  ...cleanFaqs(post.faqs),
  ...(post.hide_global_faqs ? [] : cleanFaqs(post.global_faqs)),
];

const renderTakeaways = (items: unknown) => {
  const points = Array.isArray(items) ? items.map((p) => String(p).trim()).filter(Boolean) : [];
  if (points.length === 0) return "";
  return `
            <aside aria-label="Key takeaways" class="key-takeaways mb-8 sm:mb-10">
              <p class="key-takeaways-title">Key Takeaways</p>
              <ul>${points.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>
            </aside>`;
};

/** Same markup as the app's BlogSubscribe, so the layout doesn't move when it takes over */
const renderSubscribe = (id: string, extraClass = "") => `
            <section aria-labelledby="${id}-title" class="not-prose rounded-lg border border-border p-4 ${extraClass}">
              <p id="${id}-title" class="font-semibold text-foreground">Get data-backed market insights</p>
              <p class="mt-1 text-sm text-muted-foreground">Well-researched articles on markets, equities, mutual funds and investing, delivered to your inbox.</p>
              <form class="mt-3" onsubmit="return false">
                <div class="flex gap-2">
                  <label for="${id}-email" class="sr-only">Email address</label>
                  <input id="${id}-email" type="email" required autocomplete="email" placeholder="Your email" class="flex w-full rounded-md border border-input px-3 py-2 text-sm placeholder:text-muted-foreground h-9 min-w-0 bg-background">
                  <button type="submit" class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium bg-primary text-primary-foreground px-3 h-9 shrink-0">Subscribe</button>
                </div>
                <p class="mt-2 text-xs text-muted-foreground">By subscribing you agree to receive emails from Vinca Wealth. Unsubscribe anytime.</p>
              </form>
            </section>`;

const renderFaqs = (faqs: Faq[]) => {
  if (faqs.length === 0) return "";
  return `
            <section aria-labelledby="faqs" class="blog-faqs mt-12 sm:mt-16">
              <h2 id="faqs">Frequently Asked Questions</h2>
              ${faqs.map((f) => `<details><summary>${escapeHtml(f.question)}</summary><p>${escapeHtml(f.answer)}</p></details>`).join("")}
            </section>`;
};

// Same look as the app's ArticleAuthor.tsx (author box, Vinca Verified, links, disclaimer)
const VERIFIED_TICK = (cls: string) =>
  `<svg viewBox="0 0 24 24" class="${cls} flex-shrink-0 text-primary" aria-hidden="true"><path fill="currentColor" d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4" fill="none" stroke="hsl(var(--background))" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const LINKEDIN_ICON = '<svg viewBox="0 0 24 24" class="h-4 w-4 text-[#0A66C2]" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>';

const renderAuthorAvatar = (name: string, image: string | null | undefined, size: "sm" | "lg") => {
  const box = size === "sm" ? "w-10 h-10 sm:w-12 sm:h-12 text-sm" : "w-16 h-16 sm:w-20 sm:h-20 text-xl";
  return image
    ? `<img src="${escapeHtml(optimizedImage(image, size === "sm" ? 96 : 160))}" alt="${escapeHtml(name)}" width="${size === "sm" ? 48 : 80}" height="${size === "sm" ? 48 : 80}" class="${box} rounded-full object-cover flex-shrink-0">`
    : `<span aria-hidden="true" class="${box} flex flex-shrink-0 items-center justify-center rounded-full bg-primary/15 font-bold text-primary">${escapeHtml(authorInitials(name))}</span>`;
};

const renderAuthorLinks = (name: string, url: string | null, page: string | null) => {
  if (!url && !page) return "";
  const urlLink = url
    ? `<a href="${escapeHtml(url)}" target="_blank" rel="author noopener" class="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-primary">${
        isLinkedInUrl(url) ? `${LINKEDIN_ICON} LinkedIn` : "Website"
      }</a>`
    : "";
  const pageLink = page
    ? `<a href="${escapeHtml(page)}" class="inline-flex items-center gap-1 font-semibold text-primary hover:underline">View all articles by ${escapeHtml(name.split(" ")[0])} →</a>`
    : "";
  return `<div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">${urlLink}${pageLink}</div>`;
};

const renderDisclaimer = (expert: boolean) =>
  `<aside aria-label="Disclaimer" class="mt-10 rounded-lg bg-muted/50 px-4 py-3 sm:px-5 sm:py-4 text-xs sm:text-[13px] leading-relaxed text-muted-foreground"><span class="font-semibold text-foreground/80">Disclaimer: </span>${
    expert ? `${escapeHtml(EXPERT_VIEWS_NOTE)} ` : ""
  }${escapeHtml(ARTICLE_DISCLAIMER)}</aside>`;

const renderMarkdown = (content: string, toc: TocItem[], ctas: PlacedCta[]) => {
  const anchors = new Map<string, string>();
  toc.forEach((item) => {
    anchors.set(item.title, item.anchor);
    anchors.set(item.title.toLowerCase().trim(), item.anchor);
    anchors.set(generateAnchor(item.title), item.anchor);
  });

  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading(text: string, level: number, raw: string) {
        const clean = plainText(raw);
        const id =
          anchors.get(clean) || anchors.get(clean.toLowerCase()) || anchors.get(generateAnchor(clean)) ||
          generateAnchor(clean);
        // The page title is the only H1; H1s inside the article show as H2
        const tag = `h${Math.max(level, 2)}`;
        return `<${tag} id="${escapeHtml(id)}" class="scroll-mt-24">${text}</${tag}>\n`;
      },
      link(href: string, title: string | null, text: string) {
        const external = /^https?:\/\//i.test(href) && !href.startsWith(SITE);
        return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ""}${
          external ? ' target="_blank" rel="noopener noreferrer"' : ""
        }>${text}</a>`;
      },
      image(href: string, title: string | null, text: string) {
        const set = srcSet(href, [640, 960, 1280]);
        return `<img src="${escapeHtml(optimizedImage(href, 960))}"${
          set ? ` srcset="${escapeHtml(set)}" sizes="(min-width: 1024px) 800px, 100vw"` : ""
        } alt="${escapeHtml(text)}"${title ? ` title="${escapeHtml(title)}"` : ""} class="block h-auto w-full rounded-lg" loading="lazy" decoding="async">`;
      },
      table(header: string, body: string) {
        return `<div class="my-6 w-full overflow-x-auto"><table><thead>${header}</thead><tbody>${body}</tbody></table></div>\n`;
      },
    },
  });

  // Middle-of-article and inline-marker CTAs, the same places the app puts them
  const { markdown, slots } = placeCtasInMarkdown(content, ctas);
  return (marked.parse(markdown) as string).replace(/<p>(\[\[CTA_SLOT:\d+\]\])<\/p>/g, (_match, marker: string) => {
    const cta = slots[Number(marker.match(CTA_SLOT_PATTERN)?.[1])];
    return cta ? `<div class="my-8 not-prose">${renderCta(cta)}</div>` : "";
  });
};

const renderToc = (toc: TocItem[]) => {
  const levelClass = { 1: "pl-0 text-sm font-medium", 2: "pl-4 text-sm", 3: "pl-8 text-xs" } as const;
  return `
    <nav aria-label="Table of contents" class="w-full">
      <p class="text-sm font-medium text-muted-foreground uppercase tracking-wide pb-3">On this page</p>
      <ul class="space-y-2 border-l border-border/40">
        ${toc
          .map(
            (item) => `<li><a href="#${escapeHtml(item.anchor)}" class="block w-full text-left py-1.5 px-4 -ml-px border-l-2 border-transparent text-muted-foreground hover:text-foreground ${levelClass[item.level] || levelClass[2]}">${escapeHtml(item.title)}</a></li>`,
          )
          .join("")}
      </ul>
    </nav>`;
};

/** A CTA as the app shows it (SimpleCTAComponent), with its button as a real link */
const BUTTON_CLASS =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium bg-primary text-primary-foreground hover:bg-primary/90 px-8 cta-button-enhanced h-12 text-base font-semibold";

const renderCta = (cta: PlacedCta) => {
  const href = ctaHref(cta);
  const newTab = cta.open_in_new_tab ? ' target="_blank" rel="noopener"' : "";
  const button = (extra: string) =>
    `<a href="${escapeHtml(href)}"${newTab} class="${BUTTON_CLASS} ${extra}">${escapeHtml(cta.button_text)}</a>`;
  const description = cta.description ? `<p class="text-muted-foreground leading-relaxed">${escapeHtml(cta.description)}</p>` : "";
  const headline = (extra = "") => `<h3 class="text-xl font-bold text-foreground leading-tight ${extra}">${escapeHtml(cta.headline)}</h3>`;

  if (cta.type === "banner") {
    return `<div class="cta-container cta-banner w-full"><div class="flex flex-col lg:flex-row items-center justify-between gap-6"><div class="flex-1 text-center lg:text-left">${headline("mb-3")}${description}</div><div class="flex-shrink-0">${button("min-w-[180px]")}</div></div></div>`;
  }
  if (cta.type === "card") {
    return `<div class="rounded-lg border bg-card text-card-foreground shadow-sm cta-card-elevated max-w-sm mx-auto border-0"><div class="p-8 text-center space-y-6"><div class="space-y-3">${headline()}${description}</div>${button("w-full")}</div></div>`;
  }
  return `<div class="cta-container flex flex-col items-center space-y-4 text-center max-w-md mx-auto">${headline()}${description}${button("min-w-[200px]")}</div>`;
};

const renderCtas = (ctas: PlacedCta[], position: string, wrapperClass = "space-y-8") => {
  const list = ctas.filter((c) => c.placement_position === position);
  return list.length ? `<div class="${wrapperClass}">${list.map(renderCta).join("")}</div>` : "";
};

const renderRelated = (posts: Row[]) => {
  if (posts.length === 0) return "";
  return `
      <div class="bg-muted/30 py-12 sm:py-16 lg:py-20">
        <div class="container mx-auto px-4 sm:px-6 lg:px-8">
          <div class="max-w-4xl mx-auto">
            <h2 class="text-2xl sm:text-3xl font-display font-bold mb-8 sm:mb-12">Related Articles</h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              ${posts
                .map(
                  (p) => `
              <a href="/blog/${escapeHtml(p.slug)}" class="block rounded-lg border bg-card overflow-hidden">
                ${p.featured_image ? `<div class="aspect-video overflow-hidden"><img src="${escapeHtml(optimizedImage(p.featured_image, 640))}" alt="${escapeHtml(p.title)}" width="640" height="360" loading="lazy" decoding="async" class="w-full h-full object-cover"></div>` : ""}
                <div class="p-4">
                  <span class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold mb-2 border-primary/20 text-primary bg-primary/5">${escapeHtml(p.category)}</span>
                  <h3 class="text-base font-semibold line-clamp-2">${escapeHtml(p.title)}</h3>
                </div>
              </a>`,
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>`;
};

const renderPost = (post: Row) => {
  const ctas: PlacedCta[] = post.ctas || [];
  const toc: TocItem[] = Array.isArray(post.table_of_contents) ? post.table_of_contents : [];
  const hasToc = toc.length > 0;
  const authorName = post.author?.name || post.author_name || "Vinca Wealth";
  const authorTitle = post.author?.title || post.author_title;
  const authorImage = post.author?.image || post.author_image;
  const authorBio = post.author?.bio || post.author_bio;
  const authorUrl: string | null = post.author?.profile_url || null;
  const authorPage = expertPagePath(post.author?.handle);
  const published = post.published_at || post.created_at;
  const image = post.featured_image as string | null;
  const imageSet = image ? srcSet(image, [640, 960, 1280, 1600]) : "";

  return `
    <article class="pt-16 sm:pt-20 lg:pt-24">
      <div class="bg-muted/30 py-3 sm:py-4">
        <div class="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb">
            <ol class="flex items-center gap-1 sm:gap-2 text-sm text-muted-foreground">
              <li><a href="/" class="hover:text-primary">Home</a></li>
              <li aria-hidden="true">›</li>
              <li><a href="/blog" class="hover:text-primary">Blog</a></li>
              <li aria-hidden="true">›</li>
              <li class="text-foreground truncate" aria-current="page">${escapeHtml(post.title)}</li>
            </ol>
          </nav>
        </div>
      </div>

      <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div class="flex gap-8 max-w-7xl mx-auto ${hasToc ? "" : "justify-center"}">
          <div class="min-w-0 flex-1 ${hasToc ? "max-w-4xl" : "max-w-4xl mx-auto"}">
            <div class="flex flex-wrap items-center gap-3 sm:gap-4 mb-4 sm:mb-6 text-sm text-muted-foreground">
              <a href="/blog?category=${encodeURIComponent(post.category || "")}" title="See all ${escapeHtml(post.category)} articles" class="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">${escapeHtml(post.category)}<svg class="h-3 w-3" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg></a>
              ${post.read_time ? `<span>${escapeHtml(post.read_time)}</span>` : ""}
              <time datetime="${escapeHtml(published)}">${formatDate(published)}</time>
            </div>

            <h1 class="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4 sm:mb-6 leading-tight">${escapeHtml(post.title)}</h1>

            ${post.subtitle ? `<p class="text-lg sm:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">${escapeHtml(post.subtitle)}</p>` : ""}

            ${post.quote ? `<blockquote class="border-l-4 border-primary pl-4 sm:pl-6 py-2 mb-6 sm:mb-8 text-lg sm:text-xl italic text-foreground/80 leading-relaxed">“${escapeHtml(post.quote)}”</blockquote>` : ""}

            ${image ? `
            <div class="aspect-video w-full mb-8 sm:mb-12 overflow-hidden rounded-lg">
              <img src="${escapeHtml(optimizedImage(image, 1280))}"${imageSet ? ` srcset="${escapeHtml(imageSet)}" sizes="(min-width: 1024px) 896px, 100vw"` : ""} alt="${escapeHtml(post.featured_image_alt || post.title)}" width="1280" height="720" fetchpriority="high" decoding="async" class="w-full h-full object-cover">
            </div>` : ""}

            <div class="flex items-center justify-between py-4 sm:py-6 border-y border-border mb-8 sm:mb-12">
              <div class="flex items-center gap-3 min-w-0">
                ${renderAuthorAvatar(authorName, authorImage, "sm")}
                <div class="min-w-0 space-y-0.5">
                  <div class="flex flex-wrap items-center gap-1.5 font-semibold text-sm sm:text-base">${authorPage ? `<a href="${escapeHtml(authorPage)}" class="hover:text-primary">${escapeHtml(authorName)}</a>` : escapeHtml(authorName)}<span title="Vinca Verified" class="inline-flex">${VERIFIED_TICK("h-4 w-4")}<span class="sr-only">Vinca Verified</span></span></div>
                  ${authorTitle ? `<div class="text-xs sm:text-sm text-muted-foreground">${escapeHtml(authorTitle)}</div>` : ""}
                  ${renderAuthorLinks(authorName, authorUrl, authorPage)}
                </div>
              </div>
            </div>

            ${renderTakeaways(post.key_takeaways)}

            ${renderCtas(ctas, "top")}

            ${hasToc ? `<div class="lg:hidden mb-8">${renderToc(toc)}</div>` : ""}

            ${renderSubscribe("subscribe-mobile", "lg:hidden mb-8")}

            <div class="blog-content prose prose-lg max-w-none dark:prose-invert prose-headings:scroll-mt-24">
              ${renderMarkdown(stripTrailingDisclaimer(post.content), toc, ctas)}
            </div>

            ${renderCtas(ctas, "bottom")}

            ${renderFaqs(postFaqs(post))}

            ${authorBio || authorPage ? `
            <div class="mt-12 sm:mt-16 p-6 sm:p-8 bg-muted/30 rounded-lg">
              <h2 class="text-lg sm:text-xl font-display font-bold mb-4">About the Author</h2>
              <div class="flex flex-col sm:flex-row gap-4 sm:gap-6">
                <div class="mx-auto sm:mx-0">${renderAuthorAvatar(authorName, authorImage, "lg")}</div>
                <div class="text-center sm:text-left space-y-2">
                  <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2"><p class="font-semibold text-base sm:text-lg">${escapeHtml(authorName)}</p><span class="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">${VERIFIED_TICK("h-3.5 w-3.5")}Vinca Verified</span></div>
                  ${authorTitle ? `<p class="text-sm text-muted-foreground">${escapeHtml(authorTitle)}</p>` : ""}
                  ${authorBio ? `<p class="text-sm sm:text-base text-muted-foreground leading-relaxed">${escapeHtml(authorBio)}</p>` : ""}
                  <div class="flex justify-center sm:justify-start pt-1">${renderAuthorLinks(authorName, authorUrl, authorPage)}</div>
                </div>
              </div>
            </div>` : ""}

            ${renderDisclaimer(!!post.submitted_by)}
          </div>

          <aside class="hidden lg:block w-80 flex-shrink-0 space-y-6"><div class="sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col gap-6"><div class="min-h-0 flex-1 space-y-6 overflow-y-auto">${hasToc ? renderToc(toc) : ""}${renderCtas(ctas, "below_toc")}</div>${renderSubscribe("subscribe-sidebar", "shrink-0")}</div></aside>
        </div>
      </div>
      ${renderRelated(post.related_posts || [])}
    </article>`;
};

const postHead = (post: Row) => {
  const url = `${SITE}/blog/${post.slug}`;
  const title = post.meta_title || post.title;
  const description = postDescription(post);
  const image = absoluteImage(post.og_image || post.featured_image);
  const authorName = post.author?.name || post.author_name || "Vinca Wealth";
  const published = post.published_at || post.created_at;
  const modified = post.updated_at || published;
  const noindex = post.noindex === true;
  const words = plainText(post.content || "").split(/\s+/).filter(Boolean).length;

  const graph: Row[] = [
    organization,
    website,
    {
      "@type": "WebPage",
      "@id": url,
      url,
      name: title,
      description,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      primaryImageOfPage: { "@type": "ImageObject", url: image },
      inLanguage: "en-IN",
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
    {
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: String(post.title).slice(0, 110),
      description,
      image: [image],
      datePublished: published,
      dateModified: modified,
      author: {
        "@type": "Person",
        name: authorName,
        ...(post.author?.title || post.author_title ? { jobTitle: post.author?.title || post.author_title } : {}),
        ...(post.author?.profile_url ? { url: post.author.profile_url, sameAs: [post.author.profile_url] } : {}),
        ...(post.author?.image ? { image: post.author.image } : {}),
      },
      publisher: { "@id": ORG_ID },
      mainEntityOfPage: { "@id": url },
      isPartOf: { "@id": WEBSITE_ID },
      articleSection: post.category,
      wordCount: words,
      inLanguage: "en-IN",
    },
  ];

  // FAQs shown on the page: the post's own and the company FAQs
  const faqs = postFaqs(post);
  if (faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  const featured = post.featured_image as string | null;
  const preload = featured
    ? featured.startsWith(`${SUPABASE_URL}/storage/`)
      ? `<link rel="preload" as="image" href="${escapeHtml(optimizedImage(featured, 1280))}" imagesrcset="${escapeHtml(srcSet(featured, [640, 960, 1280, 1600]))}" imagesizes="(min-width: 1024px) 896px, 100vw" fetchpriority="high">`
      : `<link rel="preload" as="image" href="${escapeHtml(featured)}" fetchpriority="high">`
    : "";

  return `
    <title>${escapeHtml(postPageTitle(title))}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="author" content="${escapeHtml(authorName)}">
    <meta name="robots" content="${noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}">
    <link rel="canonical" href="${url}">
    ${preload}
    ${socialTags({ type: "article", url, title, description, image })}
    <meta property="article:published_time" content="${escapeHtml(published)}">
    <meta property="article:modified_time" content="${escapeHtml(modified)}">
    <meta property="article:author" content="${escapeHtml(authorName)}">
    <meta property="article:section" content="${escapeHtml(post.category)}">
    <script type="application/ld+json">${scriptJson({ "@context": "https://schema.org", "@graph": graph })}</script>`;
};

/** The post's CTAs: its own placements, ones for all posts (or its category), and the defaults it shows */
const loadPostCtas = async (post: Row): Promise<PlacedCta[]> => {
  const scope = `or=(blog_post_id.eq.${post.id},and(blog_post_id.is.null,or(category_filter.is.null,category_filter.cs.{${encodeURIComponent(`"${String(post.category || "").replace(/"/g, "")}"`)}})))`;
  const [placementsResponse, defaultsResponse] = await Promise.all([
    supabaseGet(`cta_placements?select=*,cta:ctas!inner(*)&active=eq.true&ctas.status=eq.active&${scope}`),
    // Fails (and gives no defaults) until the default CTAs database update has been run
    supabaseGet("ctas?select=*&default_position=not.is.null&status=eq.active"),
  ]);
  const placements: PlacementRow[] = placementsResponse.ok ? await placementsResponse.json() : [];
  const defaults: CtaRow[] = defaultsResponse.ok ? await defaultsResponse.json() : [];
  return resolvePostCtas(placements, defaults, Array.isArray(post.hidden_default_ctas) ? post.hidden_default_ctas : []);
};

/** Published posts that can be suggested (indexable ones, if the noindex column exists) */
const loadRelatedCandidates = async (): Promise<Row[] | null> => {
  const base = `blog_posts?select=${RELATED_COLUMNS}&status=eq.published&order=published_at.desc&limit=300`;
  let response = await supabaseGet(`${base}&or=(noindex.is.null,noindex.is.false)`);
  if (!response.ok) response = await supabaseGet(base);
  return response.ok ? await response.json() : null;
};

const handlePost = async (slug: string, context: Context) => {
  const response = await supabaseGet(
    `blog_posts?select=*,author:authors(*)&slug=eq.${encodeURIComponent(slug)}&status=eq.published`,
  );
  if (!response.ok) {
    console.error(`[blog-ssr] Failed to fetch post ${slug}: ${response.status}`);
    // 503 so Google retries rather than treating this as a soft 404
    return new Response("Service Unavailable", { status: 503, headers: { "Retry-After": "300" } });
  }

  const posts: Row[] = await response.json();
  const post = posts[0];

  if (post) {
    // Company FAQs (shown on every post unless hidden; missing table = none) and related articles
    const [faqResponse, relatedResponse, ctas] = await Promise.all([
      post.hide_global_faqs ? null : supabaseGet("global_faqs?select=question,answer&order=position.asc").catch(() => null),
      loadRelatedCandidates().catch(() => null),
      loadPostCtas(post).catch(() => []),
    ]);
    post.ctas = ctas;
    // (the related posts are also embedded in the page data, so the app shows them straight away)
    if (!post.hide_global_faqs) post.global_faqs = faqResponse?.ok ? cleanFaqs(await faqResponse.json()) : [];
    post.related_posts = relatedResponse ? pickRelatedPosts(post as RelatedCandidate, relatedResponse as RelatedCandidate[]) : [];
  }
  if (!post) {
    if (LEGACY_REDIRECTS[slug]) {
      return new Response(null, {
        status: 301,
        headers: { Location: `/blog/${LEGACY_REDIRECTS[slug]}`, "Cache-Control": "public, max-age=3600" },
      });
    }


    // A renamed post: permanently redirect the old slug to the new one
    const redirect = await supabaseGet(
      `blog_slug_redirects?select=post:blog_posts(slug,status)&old_slug=eq.${encodeURIComponent(slug)}`,
    );
    if (redirect.ok) {
      const [row] = (await redirect.json()) as Row[];
      if (row?.post?.status === "published" && row.post.slug !== slug) {
        return new Response(null, {
          status: 301,
          headers: { Location: `/blog/${encodeURIComponent(row.post.slug)}`, "Cache-Control": "public, max-age=3600" },
        });
      }
    }

    // Let the app show its "Article not found" page, with a real 404 status
    const html = await (await context.next()).text();
    return new Response(
      stripDefaultHead(html).replace(
        "<head>",
        '<head>\n    <title>Article not found | Vinca Wealth</title>\n    <meta name="robots" content="noindex">',
      ),
      { status: 404, headers: { "content-type": "text/html; charset=utf-8" } },
    );
  }

  const html = await (await context.next()).text();
  return new Response(injectPage(html, postHead(post), renderPost(post), { id: "blog-post-data", value: post }), {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      "netlify-cdn-cache-control": "public, max-age=300, stale-while-revalidate=86400",
      "x-robots-tag": post.noindex === true ? "noindex, follow" : "index, follow",
    },
  });
};

/* ------------------------------------------------------------------------- */
/* Blog listing                                                              */
/* ------------------------------------------------------------------------- */

const LISTING_COLUMNS = "id,title,slug,excerpt,featured_image,category,read_time,published_at,created_at";

const renderListing = (posts: Row[], page: number, totalPages: number) => `
    <section class="p-8 sm:py-12 lg:py-16 mt-16">
      <div class="mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col lg:flex-row gap-8">
          <div class="lg:w-2/3">
            <h1 class="text-3xl sm:text-4xl font-display font-bold mb-8">Vinca Wealth Blog</h1>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              ${posts
                .map(
                  (post, index) => `
              <article class="rounded-lg border bg-background overflow-hidden h-full">
                <a href="/blog/${escapeHtml(post.slug)}" class="block h-full">
                  ${post.featured_image ? `<div class="aspect-video overflow-hidden"><img src="${escapeHtml(optimizedImage(post.featured_image, 640))}" alt="${escapeHtml(post.title)}" width="640" height="360" ${index < 3 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" class="w-full h-full object-cover"></div>` : ""}
                  <div class="p-3 sm:p-4 lg:p-6">
                    <div class="flex items-center justify-between text-xs sm:text-sm mb-2">
                      <span class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-primary/20 text-primary bg-primary/5">${escapeHtml(post.category)}</span>
                      ${post.read_time ? `<span class="text-muted-foreground">${escapeHtml(post.read_time)}</span>` : ""}
                    </div>
                    <h2 class="text-sm sm:text-base lg:text-lg font-display font-semibold line-clamp-2 leading-tight">${escapeHtml(post.title)}</h2>
                    ${post.excerpt ? `<p class="text-muted-foreground line-clamp-3 text-xs sm:text-sm mt-3 leading-relaxed">${escapeHtml(post.excerpt)}</p>` : ""}
                    <time class="block text-xs text-muted-foreground mt-3" datetime="${escapeHtml(post.published_at || post.created_at)}">${formatDate(post.published_at || post.created_at)}</time>
                  </div>
                </a>
              </article>`,
                )
                .join("")}
            </div>
            ${renderPagination(page, totalPages)}
          </div>
        </div>
      </div>
    </section>`;

const pageHref = (page: number) => (page <= 1 ? "/blog" : `/blog?page=${page}`);

const renderPagination = (page: number, totalPages: number) => {
  if (totalPages <= 1) return "";
  const links = Array.from({ length: totalPages }, (_, i) => i + 1)
    .map((p) =>
      p === page
        ? `<span aria-current="page" class="inline-flex h-9 min-w-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground">${p}</span>`
        : `<a href="${pageHref(p)}" class="inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm hover:bg-muted">${p}</a>`,
    )
    .join("");
  return `
            <nav aria-label="Blog pages" class="flex flex-wrap items-center justify-center gap-2 pt-8">
              ${page > 1 ? `<a href="${pageHref(page - 1)}" rel="prev" class="inline-flex h-9 items-center rounded-md border px-3 text-sm hover:bg-muted">Previous</a>` : ""}
              ${links}
              ${page < totalPages ? `<a href="${pageHref(page + 1)}" rel="next" class="inline-flex h-9 items-center rounded-md border px-3 text-sm hover:bg-muted">Next</a>` : ""}
            </nav>`;
};

const handleListing = async (url: URL, context: Context) => {
  const response = await supabaseGet(
    `blog_posts?select=${LISTING_COLUMNS}&status=eq.published&or=(noindex.is.null,noindex.is.false)&order=published_at.desc`,
  );
  // noindex column may not exist yet: fall back to all published posts
  const fallback = response.ok
    ? response
    : await supabaseGet(`blog_posts?select=${LISTING_COLUMNS}&status=eq.published&order=published_at.desc`);
  if (!fallback.ok) {
    console.error(`[blog-ssr] Failed to fetch posts: ${fallback.status}`);
    return; // serve the plain app
  }

  const posts: Row[] = await fallback.json();
  const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
  const requested = Number.parseInt(url.searchParams.get("page") || "1", 10);
  const page = Number.isFinite(requested) && requested >= 1 ? requested : 1;

  if (page > totalPages || (url.searchParams.has("page") && page === 1)) {
    return new Response(null, { status: 301, headers: { Location: pageHref(Math.min(page, totalPages)) } });
  }

  const pagePosts = posts.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  const canonical = `${SITE}${pageHref(page)}`;
  const title = page > 1 ? `${LISTING_TITLE} - Page ${page}` : LISTING_TITLE;

  const graph = [
    organization,
    website,
    {
      "@type": "CollectionPage",
      "@id": canonical,
      url: canonical,
      name: title,
      description: LISTING_DESCRIPTION,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${canonical}#breadcrumb` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: pagePosts.map((post, i) => ({
          "@type": "ListItem",
          position: (page - 1) * POSTS_PER_PAGE + i + 1,
          url: `${SITE}/blog/${post.slug}`,
          name: post.title,
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${canonical}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
      ],
    },
  ];

  const head = `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(LISTING_DESCRIPTION)}">
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
    <link rel="canonical" href="${canonical}">
    ${page > 1 ? `<link rel="prev" href="${SITE}${pageHref(page - 1)}">` : ""}
    ${page < totalPages ? `<link rel="next" href="${SITE}${pageHref(page + 1)}">` : ""}
    ${socialTags({ type: "website", url: canonical, title, description: LISTING_DESCRIPTION, image: DEFAULT_IMAGE })}
    <script type="application/ld+json">${scriptJson({ "@context": "https://schema.org", "@graph": graph })}</script>`;

  const html = await (await context.next()).text();
  return new Response(injectPage(html, head, renderListing(pagePosts, page, totalPages), { id: "blog-list-data", value: posts }), {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      "netlify-cdn-cache-control": "public, max-age=300, stale-while-revalidate=86400",
      "x-robots-tag": "index, follow",
      "netlify-vary": "query=page",
    },
  });
};

/* ------------------------------------------------------------------------- */

const handler = async (request: Request, context: Context): Promise<Response | undefined> => {
  const url = new URL(request.url);
  if (request.method !== "GET" && request.method !== "HEAD") return;

  try {
    if (url.pathname === "/blog" || url.pathname === "/blog/") {
      // A category view (/blog?category=...) is filtered by the app; its canonical stays /blog
      if (url.searchParams.has("category")) return;
      return await handleListing(url, context);
    }

    const slug = decodeURIComponent(url.pathname.replace(/^\/blog\//, "").replace(/\/$/, ""));
    if (!slug || slug.includes("/")) return;
    return await handlePost(slug, context);
  } catch (error) {
    console.error("[blog-ssr] Error rendering blog page:", error);
    return new Response("Service Unavailable", { status: 503, headers: { "Retry-After": "300" } });
  }
};

// Every response gets the site's security headers (_headers doesn't apply here)
export default async (request: Request, context: Context) => withSecurityHeaders(await handler(request, context));

export const config = {
  path: ["/blog", "/blog/*"],
  excludedPath: ["/blog/cms", "/blog/cms/*"],
  // Responses opt in to CDN caching with Netlify-CDN-Cache-Control
  cache: "manual",
};
