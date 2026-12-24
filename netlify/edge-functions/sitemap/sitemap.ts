import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.79.0';

const SUPABASE_URL = 'https://xmmyjphoaqazwlifehxs.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhtbXlqcGhvYXFhendsaWZlaHhzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg1MTY4NjMsImV4cCI6MjA2NDA5Mjg2M30.E7O_Q0Zcz0S-6ERl0JE-6SUth-lMLMbzTNGrdhDq_1k';

export default async (request: Request) => {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  // Fetch all published blog posts
  const { data: posts, error } = await supabase
    .from('blog_posts')
    .select('slug, updated_at, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  if (error) {
    console.error('Error fetching posts for sitemap:', error);
    // Return a minimal sitemap with just the homepage if there's an error
    const baseUrl = 'https://vincawealth.com';
    const minimalSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>2025-01-01T00:00:00.000Z</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/blog</loc>
    <lastmod>2025-01-01T00:00:00.000Z</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
</urlset>`;
    return new Response(minimalSitemap, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=300, s-maxage=300',
      },
    });
  }

  const baseUrl = 'https://vincawealth.com';

  // Helper function to format dates properly for sitemap
  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return '2025-01-01T00:00:00.000Z';
    try {
      return new Date(dateString).toISOString();
    } catch {
      return '2025-01-01T00:00:00.000Z';
    }
  };

  // Published events, each with a page of its own (none if the request fails)
  const { data: events } = await supabase
    .from('events')
    .select('id, created_at')
    .eq('is_published', true)
    .order('event_date', { ascending: false });

  // Expert Panel members' public profiles (none if the request fails)
  const { data: experts } = await supabase.rpc('list_expert_handles');

  // Use the most recently published post date for the blog listing page lastmod
  const latestPostDate = posts && posts.length > 0
    ? formatDate(posts[0].published_at || posts[0].updated_at)
    : '2025-01-01T00:00:00.000Z';

  // Generate sitemap XML
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
  
  <!-- Homepage (pages without a reliable last-changed date leave lastmod out) -->
  <url>
    <loc>${baseUrl}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>

  <!-- Blog listing page -->
  <url>
    <loc>${baseUrl}/blog</loc>
    <lastmod>${latestPostDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>

  <!-- Individual blog posts -->
  ${posts && posts.length > 0 ? posts.map(post => `  <url>
    <loc>${baseUrl}/blog/${post.slug}</loc>
    <lastmod>${formatDate(post.updated_at || post.published_at)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('\n') : ''}

  <!-- Financial Freedom Calculator -->
  <url>
    <loc>${baseUrl}/financial-freedom-calculator</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>

  <!-- Real Worth Calculator -->
  <url>
    <loc>${baseUrl}/real-worth-calculator</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>

  <!-- Compass call -->
  <url>
    <loc>${baseUrl}/compass</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>

  <!-- Expert Panel -->
  <url>
    <loc>${baseUrl}/expert-panel</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
${((experts as { handle: string; updated_at: string }[] | null) || []).map((expert) => `  <url>
    <loc>${baseUrl}/experts/${expert.handle}</loc>
    <lastmod>${formatDate(expert.updated_at)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>`).join('\n')}

  <!-- Events -->
  <url>
    <loc>${baseUrl}/events</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
${(events || []).map((event) => `  <url>
    <loc>${baseUrl}/events/${event.id}</loc>
    <lastmod>${formatDate(event.created_at)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`).join('\n')}



  <!-- Privacy Policy -->
  <url>
    <loc>${baseUrl}/privacy-policy</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>

  <!-- Terms of Use -->
  <url>
    <loc>${baseUrl}/terms</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>

</urlset>`;

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
};

export const config = { path: '/sitemap.xml' };
