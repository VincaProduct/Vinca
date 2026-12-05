// Expert Panel: shared types and labels (see supabase/migrations/20261126000000_expert_panel.sql)

export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface PanelApplication {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  linkedin_url: string | null;
  occupation: string;
  topics: string;
  sample_url: string | null;
  status: ApplicationStatus;
  review_note: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export interface PanelMembership {
  user_id: string;
  author_id: string | null;
  level: 'member' | 'associate' | 'senior';
  status: 'active' | 'paused';
  approved_at: string;
}

export interface MyArticle {
  id: string;
  title: string;
  slug: string;
  status: string | null;
  submitted_at: string | null;
  published_at: string | null;
  updated_at: string;
  review_note: string | null;
  changes_requested_at: string | null;
  total_views: number;
  views_30d: number;
}

/** Where a member's article stands, as the member sees it */
export type ArticleStage = 'draft' | 'in_review' | 'changes_requested' | 'published' | 'archived';

export const articleStage = (a: { status: string | null; submitted_at: string | null; review_note?: string | null }): ArticleStage => {
  if (a.status === 'published') return 'published';
  if (a.status === 'archived') return 'archived';
  if (a.submitted_at) return 'in_review';
  return a.review_note ? 'changes_requested' : 'draft';
};

export const STAGE_LABEL: Record<ArticleStage, string> = {
  draft: 'Draft',
  in_review: 'In review',
  changes_requested: 'Changes requested',
  published: 'Published',
  archived: 'Archived',
};

export const STAGE_CLASS: Record<ArticleStage, string> = {
  draft: 'bg-muted text-muted-foreground',
  in_review: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  changes_requested: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200',
  published: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200',
  archived: 'bg-muted text-muted-foreground',
};

export const LEVEL_LABEL: Record<PanelMembership['level'], string> = {
  member: 'Member',
  associate: 'Associate',
  senior: 'Senior Member',
};

/** Same categories as the Blog CMS */
export const ARTICLE_CATEGORIES = [
  'Retirement Planning',
  'Tax Planning',
  'Investment Strategies',
  'Market Analysis',
  'Estate Planning',
  'Financial Education',
  'Technology',
];

/** URL slug from a title, with a short suffix so two writers never clash */
export const articleSlug = (title: string) => {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
  return `${base || 'article'}-${Math.random().toString(36).slice(2, 6)}`;
};

/** Public portfolio page of an Expert Panel member */
export const expertProfileUrl = (handle: string) => `https://vincawealth.com/experts/${handle}`;

/**
 * Titles only SEBI-registered Investment Advisers / Research Analysts may use
 * (SEBI finfluencer rules, AMFI guidance). Panel members can't put them in
 * their application or public profile; a registered member writes to us and
 * the team adds it after checking the registration.
 */
const RESTRICTED_TITLE =
  /\b(advis[eo]rs?|advisory|financial planners?|financial planning|wealth managers?|wealth management|investment consultants?|financial consultants?|portfolio managers?)\b/i;

export const restrictedTitleIn = (...texts: (string | null | undefined)[]) => {
  for (const t of texts) {
    const m = (t || '').match(RESTRICTED_TITLE);
    if (m) return m[0];
  }
  return null;
};

export const RESTRICTED_TITLE_NOTE =
  "Please don't call yourself an advisor, adviser, financial planner, wealth manager or investment consultant unless you are registered with SEBI as an Investment Adviser or Research Analyst. If you are, write to support@vincawealth.com with your registration number and we'll add it after checking.";
