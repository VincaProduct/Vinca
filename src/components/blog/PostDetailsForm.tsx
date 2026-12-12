
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ImageUpload } from './ImageUpload';
import { FeaturedImageField } from '@/components/blog/FeaturedImageField';

interface PostDetailsFormProps {
  formData: {
    title: string;
    subtitle: string;
    quote: string;
    slug: string;
    category: string;
    read_time: string;
    featured_image: string;
    excerpt: string;
  };
  onUpdate: (updates: Partial<PostDetailsFormProps['formData']>) => void;
  /** Read time worked out from the content's length, used unless switched off */
  readTimeAuto: boolean;
  onReadTimeAutoChange: (auto: boolean) => void;
  autoReadTime: string;
  onFeaturedImageUploaded: (url: string) => void;
  onFeaturedImageRemoved: () => void;
}

const categories = [
  'Technology',
  'Retirement Planning',
  'Tax Planning',
  'Investment Strategies',
  'Market Analysis',
  'Estate Planning',
  'Financial Education',
];

export const PostDetailsForm = ({ 
  formData, 
  onUpdate, 
  readTimeAuto,
  onReadTimeAutoChange,
  autoReadTime,
  onFeaturedImageUploaded, 
  onFeaturedImageRemoved 
}: PostDetailsFormProps) => {
  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  // The address fills in from the SEO title (in the SEO section), not the title
  const handleTitleChange = (title: string) => {
    onUpdate({ title });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Post Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Title *</label>
          <Input
            value={formData.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Enter post title"
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Subtitle</label>
          <Input
            value={formData.subtitle}
            onChange={(e) => onUpdate({ subtitle: e.target.value })}
            placeholder="Optional subtitle"
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Quote</label>
          <Textarea
            value={formData.quote}
            onChange={(e) => onUpdate({ quote: e.target.value })}
            placeholder="Optional inspirational quote shown at the top of the article"
            rows={2}
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Slug *</label>
          <Input
            value={formData.slug}
            onChange={(e) => onUpdate({ slug: e.target.value })}
            placeholder="fills in from the SEO title"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Category *</label>
            <Select
              value={formData.category}
              onValueChange={(value) => onUpdate({ category: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">Read Time</label>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                Automatic
                <Switch
                  checked={readTimeAuto}
                  onCheckedChange={(auto) => {
                    // Start manual editing from the calculated value
                    if (!auto) onUpdate({ read_time: autoReadTime });
                    onReadTimeAutoChange(auto);
                  }}
                  aria-label="Calculate read time automatically"
                />
              </label>
            </div>
            <Input
              value={readTimeAuto ? autoReadTime : formData.read_time}
              onChange={(e) => onUpdate({ read_time: e.target.value })}
              placeholder="5 min read"
              disabled={readTimeAuto}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {readTimeAuto
                ? 'Worked out from the length of the content. Switch off to type your own.'
                : 'Typed by you. Switch on to work it out from the content.'}
            </p>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Featured Image</label>
          <FeaturedImageField
            title={formData.title}
            label="Featured Image"
            folder="featured"
            currentImage={formData.featured_image}
            onImageUploaded={onFeaturedImageUploaded}
            onImageRemoved={onFeaturedImageRemoved}
            allowCustom
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Excerpt</label>
          <Textarea
            value={formData.excerpt}
            onChange={(e) => onUpdate({ excerpt: e.target.value })}
            placeholder="Brief description of the post"
            rows={3}
          />
        </div>
      </CardContent>
    </Card>
  );
};
