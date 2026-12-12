
import { useState, useEffect, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Eye } from 'lucide-react';
import { useBlogPosts } from '@/hooks/useBlogPosts';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { PostDetailsForm } from './PostDetailsForm';
import { AuthorSelect } from './AuthorSelect';
import { ContentForm } from './ContentForm';
import { PostFormActions } from './PostFormActions';
import { TOCEditor, type TOCItem } from './TOCEditor';
import { CTASelectionForm, saveCTAPlacements, type SelectedCTA } from './CTASelectionForm';
import { useCTAPlacements } from '@/hooks/useCTAs';
import { BlogPreviewDialog } from './BlogPreviewDialog';
import { SeoFieldsForm } from './SeoFieldsForm';
import { KeyTakeawaysForm, MAX_TAKEAWAYS } from './KeyTakeawaysForm';
import { PostFaqsForm } from './PostFaqsForm';
import { cleanFaqs, type FaqItem } from '@/lib/faqs';
import { estimateReadTime } from '@/lib/readTime';
import { sameToc, tocFromMarkdown } from '@/lib/toc';
import type { Json, Tables } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { slugFromText, isDraftSlug } from '@/lib/expertPanel';

type BlogPost = Tables<'blog_posts'>;

interface BlogPostFormProps {
  post?: BlogPost | null;
  onClose: () => void;
}

export const BlogPostForm = ({ post, onClose }: BlogPostFormProps) => {
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    quote: '',
    content: '',
    excerpt: '',
    slug: '',
    category: '',
    featured_image: '',
    read_time: '5 min read',
    status: 'draft' as 'draft' | 'published' | 'archived',
    author_id: '',
    table_of_contents: [] as TOCItem[],
    meta_title: '',
    meta_description: '',
    focus_keyword: '',
    key_takeaways: [] as string[],
    faqs: [] as FaqItem[],
    hide_global_faqs: false,
    hidden_default_ctas: [] as string[],
  });
  // Table of contents follows the H2/H3 headings unless switched to manual
  const [tocAuto, setTocAuto] = useState(true);
  // Read time follows the content's length unless switched to manual
  const [readTimeAuto, setReadTimeAuto] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { createPost, updatePost } = useBlogPosts();
  const ctaPlacements = useCTAPlacements();
  // CTAs added/changed in the CTA section (null = untouched); saved with the post
  const [ctaSelection, setCtaSelection] = useState<SelectedCTA[] | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  // Typed by hand (then the SEO title no longer fills it in)
  const slugEdited = useRef(false);
  // Changes an Expert Panel writer sent for this live article
  const [pendingRevision, setPendingRevision] = useState<{ id: string; fields: Record<string, any>; updated_at: string } | null>(null);
  const [loadedRevisionId, setLoadedRevisionId] = useState<string | null>(null);

  useEffect(() => {
    if (post) {
      const savedToc = (post.table_of_contents as unknown as TOCItem[]) || [];
      setFormData({
        title: post.title,
        subtitle: post.subtitle || '',
        quote: post.quote || '',
        content: post.content,
        excerpt: post.excerpt || '',
        slug: isDraftSlug(post.slug) ? '' : post.slug,
        category: post.category,
        featured_image: post.featured_image || '',
        read_time: post.read_time || '5 min read',
        status: post.status as 'draft' | 'published' | 'archived' || 'draft',
        author_id: post.author_id || '',
        table_of_contents: savedToc,
        meta_title: post.meta_title || '',
        meta_description: post.meta_description || '',
        focus_keyword: post.focus_keyword || '',
        key_takeaways: post.key_takeaways || [],
        faqs: cleanFaqs(post.faqs),
        hide_global_faqs: post.hide_global_faqs ?? false,
        hidden_default_ctas: post.hidden_default_ctas ?? [],
      });
      // Keep a hand-edited TOC as it is; otherwise follow the headings
      setTocAuto(savedToc.length === 0 || sameToc(savedToc, tocFromMarkdown(post.content)));
      // "5 min read" was the old fixed default, so treat it as not chosen by hand
      const savedReadTime = (post.read_time || '').trim();
      setReadTimeAuto(!savedReadTime || savedReadTime === '5 min read' || savedReadTime === estimateReadTime(post.content));
      slugEdited.current = !isDraftSlug(post.slug);
      setLoadedRevisionId(null);
      (supabase as any)
        .from('blog_post_revisions')
        .select('id, fields, updated_at')
        .eq('post_id', post.id)
        .eq('status', 'pending')
        .maybeSingle()
        .then(({ data }: { data: { id: string; fields: Record<string, any>; updated_at: string } | null }) => setPendingRevision(data ?? null));
    }
  }, [post]);

  const autoToc = useMemo(() => tocFromMarkdown(formData.content), [formData.content]);
  const tableOfContents = tocAuto ? autoToc : formData.table_of_contents;
  const autoReadTime = useMemo(() => estimateReadTime(formData.content), [formData.content]);
  const readTime = readTimeAuto ? autoReadTime : formData.read_time.trim() || autoReadTime;

  const updateFormData = (updates: Partial<typeof formData>) => {
    if ('slug' in updates) slugEdited.current = true;
    // The address follows the SEO title until someone types their own
    const auto = 'meta_title' in updates && !slugEdited.current ? { slug: slugFromText(updates.meta_title || '') } : {};
    setFormData(prev => ({ ...prev, ...updates, ...auto }));
  };

  /** Put the writer's waiting changes into the form, to review and publish */
  const loadRevision = () => {
    if (!pendingRevision) return;
    const f = pendingRevision.fields;
    const keys = ['title', 'subtitle', 'quote', 'category', 'excerpt', 'featured_image', 'content', 'meta_title', 'meta_description', 'focus_keyword'] as const;
    const changes: Partial<typeof formData> = {};
    keys.forEach((k) => { if (f[k] !== undefined) (changes as any)[k] = f[k] ?? ''; });
    if (Array.isArray(f.key_takeaways)) changes.key_takeaways = f.key_takeaways;
    if (f.faqs !== undefined) changes.faqs = cleanFaqs(f.faqs);
    setFormData((prev) => ({ ...prev, ...changes }));
    setLoadedRevisionId(pendingRevision.id);
    toast({ title: "Writer's changes loaded", description: 'Review them, then click Publish to apply them to the live article.' });
  };

  const discardRevision = async () => {
    if (!pendingRevision) return;
    const { error } = await (supabase as any).from('blog_post_revisions').update({ status: 'discarded', updated_at: new Date().toISOString() }).eq('id', pendingRevision.id);
    if (error) { toast({ title: "Couldn't discard the changes", variant: 'destructive' }); return; }
    setPendingRevision(null);
    setLoadedRevisionId(null);
    toast({ title: "Writer's changes discarded" });
  };

  const handleFeaturedImageUploaded = (url: string) => {
    updateFormData({ featured_image: url });
  };

  const handleFeaturedImageRemoved = () => {
    updateFormData({ featured_image: '' });
  };

  const handleSave = async (status: 'draft' | 'published') => {
    // No address typed: make one from the SEO title (or the title)
    const finalSlug = formData.slug.trim() || slugFromText(formData.meta_title.trim() || formData.title.trim());
    if (finalSlug !== formData.slug) setFormData((prev) => ({ ...prev, slug: finalSlug }));
    if (!formData.title || !formData.content || !formData.category || !finalSlug || !formData.author_id) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields including selecting an author',
        variant: 'destructive',
      });
      return;
    }

    // SEO title/description fall back to the post title/excerpt when left empty
    const metaTitle = formData.meta_title.trim() || formData.title.trim();
    const metaDescription = formData.meta_description.trim() || formData.excerpt.trim();
    if (status === 'published' && !metaDescription) {
      toast({
        title: 'Meta description needed',
        description: 'Add a Meta Description (or an Excerpt) in the SEO section before publishing.',
        variant: 'destructive',
      });
      return;
    }

    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to save posts',
        variant: 'destructive',
      });
      return;
    }

    setSaving(true);
    try {
      // Sent only once the database has the column (posts loaded with it) or
      // when a default CTA has been switched off
      const { hidden_default_ctas, ...fields } = formData;
      const postData = {
        ...fields,
        slug: finalSlug,
        ...((post && 'hidden_default_ctas' in post) || hidden_default_ctas.length > 0 ? { hidden_default_ctas } : {}),
        status,
        published_at: status === 'published' ? new Date().toISOString() : null,
        table_of_contents: tableOfContents as unknown as Json,
        read_time: readTime,
        meta_title: metaTitle,
        meta_description: metaDescription || null,
        focus_keyword: formData.focus_keyword.trim() || null,
        key_takeaways: formData.key_takeaways.map((p) => p.trim()).filter(Boolean).slice(0, MAX_TAKEAWAYS),
        faqs: cleanFaqs(formData.faqs) as unknown as Json,
        // Legacy fields for backward compatibility
        author_name: '',
        author_title: '',
        author_bio: '',
        author_image: '',
      };

      const saved = post ? await updatePost(post.id, postData) : await createPost(postData);

      // The writer's waiting changes are now in the article
      if (loadedRevisionId) {
        await (supabase as any).from('blog_post_revisions').update({ status: 'applied', updated_at: new Date().toISOString() }).eq('id', loadedRevisionId);
      }

      // Attach the CTAs chosen in the CTA section (a new post only has an id now)
      let ctaError = false;
      if (ctaSelection && saved?.id) {
        try {
          await saveCTAPlacements(saved.id, ctaSelection, ctaPlacements);
        } catch {
          ctaError = true;
        }
      }

      toast({
        title: 'Success',
        description: post ? 'Post updated successfully' : 'Post created successfully',
      });
      if (ctaError) {
        toast({
          title: "CTAs weren't saved",
          description: 'The post was saved, but its CTAs could not be. Open the post again and save the CTAs.',
          variant: 'destructive',
        });
      }

      onClose();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save post',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const openPreview = () => {
    if (!formData.title && !formData.content) {
      toast({ title: 'Nothing to preview yet', description: 'Add a title or some content first.' });
      return;
    }
    setPreviewOpen(true);
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-4xl py-2 sm:py-4">
      <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
        <Button variant="outline" onClick={onClose} size="sm" className="shrink-0">
          <ArrowLeft className="w-4 h-4 mr-1 sm:mr-2" />
          <span className="hidden sm:inline">Back</span>
        </Button>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold truncate flex-1">
          {post ? 'Edit Post' : 'Create New Post'}
        </h1>
        <Button variant="outline" size="sm" onClick={openPreview} className="shrink-0">
          <Eye className="w-4 h-4 mr-2" />
          Preview
        </Button>
      </div>

      {pendingRevision && (
        <div className="mb-6 rounded-lg border border-amber-300/70 bg-amber-50/60 p-4 dark:bg-amber-900/10">
          <p className="font-semibold text-foreground">Writer's changes waiting for review</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {loadedRevisionId
              ? 'Loaded into the editor below. Check them, then click Publish to update the live article.'
              : `Sent ${new Date(pendingRevision.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}. The live article is unchanged until you apply them.`}
          </p>
          {!loadedRevisionId && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" onClick={loadRevision}>Load changes into the editor</Button>
              <Button size="sm" variant="outline" onClick={discardRevision}>Discard changes</Button>
            </div>
          )}
        </div>
      )}

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 [&>*]:min-w-0">
        <PostDetailsForm
          formData={{
            title: formData.title,
            subtitle: formData.subtitle,
            quote: formData.quote,
            slug: formData.slug,
            category: formData.category,
            read_time: formData.read_time,
            featured_image: formData.featured_image,
            excerpt: formData.excerpt,
          }}
          onUpdate={updateFormData}
          readTimeAuto={readTimeAuto}
          onReadTimeAutoChange={setReadTimeAuto}
          autoReadTime={autoReadTime}
          onFeaturedImageUploaded={handleFeaturedImageUploaded}
          onFeaturedImageRemoved={handleFeaturedImageRemoved}
        />

        <SeoFieldsForm
          metaTitle={formData.meta_title}
          metaDescription={formData.meta_description}
          focusKeyword={formData.focus_keyword}
          title={formData.title}
          excerpt={formData.excerpt}
          slug={formData.slug}
          content={formData.content}
          onUpdate={updateFormData}
        />

        <AuthorSelect
          value={formData.author_id}
          onChange={(authorId) => updateFormData({ author_id: authorId })}
        />

        <ContentForm
          content={formData.content}
          onContentChange={(content) => updateFormData({ content })}
        />

        <KeyTakeawaysForm
          items={formData.key_takeaways}
          onChange={(key_takeaways) => updateFormData({ key_takeaways })}
        />

        <TOCEditor
          items={formData.table_of_contents}
          onItemsChange={(table_of_contents) => updateFormData({ table_of_contents })}
          auto={tocAuto}
          onAutoChange={setTocAuto}
          autoItems={autoToc}
        />

        <PostFaqsForm
          items={formData.faqs}
          onChange={(faqs) => updateFormData({ faqs })}
          showGlobalFaqs={!formData.hide_global_faqs}
          onShowGlobalFaqsChange={(show) => updateFormData({ hide_global_faqs: !show })}
        />

        <CTASelectionForm
          blogPostId={post?.id}
          onCTASelectionChange={setCtaSelection}
          hiddenDefaults={formData.hidden_default_ctas}
          onHiddenDefaultsChange={(ids) => updateFormData({ hidden_default_ctas: ids })}
        />

        <PostFormActions
          onSaveDraft={() => handleSave('draft')}
          onPublish={() => handleSave('published')}
          onPreview={openPreview}
          saving={saving}
        />
      </div>

      <BlogPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        post={{
          ...(post || {}),
          ...formData,
          id: post?.id || 'preview',
          table_of_contents: tableOfContents,
          read_time: readTime,
          meta_title: formData.meta_title.trim() || formData.title,
          meta_description: formData.meta_description.trim() || formData.excerpt,
          published_at: post?.published_at || null,
          created_at: post?.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }}
      />
    </div>
  );
};
