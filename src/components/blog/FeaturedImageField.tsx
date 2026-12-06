import { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { ImageUpload } from '@/components/blog/ImageUpload';
import { composeOnBrandBackground, featuredImagePrompt } from '@/lib/brandedFeaturedImage';

interface FeaturedImageFieldProps {
  /** The article title, put into the ChatGPT prompt */
  title: string;
  currentImage?: string;
  onImageUploaded: (url: string) => void;
  onImageRemoved?: () => void;
  folder?: string;
  label?: string;
  /** Admins may switch the brand background off and upload a finished image */
  allowCustom?: boolean;
}

/**
 * Featured image with Vinca branding: copy the ChatGPT prompt (with this
 * article's title), upload the background-less image it makes, and it's
 * placed in the centre of the brand background and saved small.
 */
export const FeaturedImageField = ({
  title,
  currentImage,
  onImageUploaded,
  onImageRemoved,
  folder = 'posts',
  label = 'Upload featured image',
  allowCustom = false,
}: FeaturedImageFieldProps) => {
  const { toast } = useToast();
  const [branded, setBranded] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const prompt = featuredImagePrompt(title);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      const area = document.createElement('textarea');
      area.value = prompt;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
    toast({ title: 'Prompt copied', description: 'Paste it in ChatGPT, then upload the image it makes below.' });
  };

  const prepareFile = async (file: File) => {
    try {
      const { file: branded, transparent } = await composeOnBrandBackground(file);
      if (!transparent) {
        toast({
          title: 'Tip: use a background-less image',
          description:
            "This image has its own background, so it shows as a box on the Vinca background. Ask ChatGPT to 'remove the background and give me a transparent PNG', then upload again.",
        });
      }
      return branded;
    } catch {
      toast({ title: "Couldn't prepare the image", description: 'Please try a PNG or JPG file.', variant: 'destructive' });
      return file;
    }
  };

  return (
    <div className="space-y-4 min-w-0">
      {branded && (
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 space-y-3">
          <div className="flex items-start gap-2">
            <Sparkles className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-foreground">Make your image in 3 steps</p>
              <ol className="list-decimal space-y-0.5 pl-4 text-muted-foreground">
                <li>{title.trim() ? 'Click Copy prompt (it already has your title).' : 'Type your title above, then click Copy prompt.'}</li>
                <li>Paste it in ChatGPT and download the image it makes (a PNG with a transparent background).</li>
                <li>Upload that image below. We'll place it on the Vinca background for you.</li>
              </ol>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" onClick={copyPrompt} className="gap-2">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy prompt'}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setShowPrompt((v) => !v)}>
              {showPrompt ? 'Hide prompt' : 'See prompt'}
            </Button>
          </div>
          {showPrompt && (
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-md border bg-background p-3 text-xs text-muted-foreground">
              {prompt}
            </pre>
          )}
        </div>
      )}

      {allowCustom && (
        <label className="flex items-center gap-3 text-sm">
          <Switch checked={branded} onCheckedChange={setBranded} aria-label="Place the image on the Vinca background" />
          <span className="text-muted-foreground">
            {branded ? 'Place my image on the Vinca background' : 'Upload a finished image as it is'}
          </span>
        </label>
      )}

      <ImageUpload
        folder={folder}
        label={label}
        currentImage={currentImage}
        onImageUploaded={onImageUploaded}
        onImageRemoved={onImageRemoved}
        prepareFile={branded ? prepareFile : undefined}
        hint={branded ? 'A background-less PNG works best · we add the Vinca background' : undefined}
      />
    </div>
  );
};
