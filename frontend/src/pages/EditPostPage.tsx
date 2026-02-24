import { useState, useEffect } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetPost, useUpdatePost } from '../hooks/useQueries';
import { PostType, Genre, type RichMedia, ExternalBlob } from '../backend';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import StarRating from '../components/StarRating';
import RichTextEditor from '../components/RichTextEditor';
import MediaUploadSection from '../components/MediaUploadSection';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const GENRES = [
  { value: Genre.fantasy, label: 'Fantasy' },
  { value: Genre.romance, label: 'Romance' },
  { value: Genre.mystery, label: 'Mystery' },
  { value: Genre.scifi, label: 'Sci-Fi' },
  { value: Genre.nonFiction, label: 'Non-Fiction' },
  { value: Genre.horror, label: 'Horror' },
  { value: Genre.historical, label: 'Historical' },
];

export default function EditPostPage() {
  const { postId } = useParams({ from: '/auth/edit-post/$postId' });
  const navigate = useNavigate();
  const { data: post, isLoading } = useGetPost(postId);
  const updatePost = useUpdatePost();

  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState<Genre | null>(null);
  const [rating, setRating] = useState(0);
  const [richText, setRichText] = useState('');
  const [mediaItems, setMediaItems] = useState<RichMedia[]>([]);
  const [coverImage, setCoverImage] = useState<ExternalBlob | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (post && !initialized) {
      setTitle(post.title ?? '');
      setGenre(post.genre ?? null);
      setRating(post.rating ?? 0);
      setRichText(post.richText ?? '');
      setMediaItems(post.media as RichMedia[]);
      setCoverImage(post.coverImage ?? null);
      setInitialized(true);
    }
  }, [post, initialized]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { toast.error('Please enter a title'); return; }

    try {
      await updatePost.mutateAsync({
        postId,
        genre,
        rating: rating || null,
        title: title.trim(),
        richText: richText || null,
        coverImage,
        media: mediaItems,
      });
      toast.success('Post updated! 🌸');
      navigate({ to: '/post/$postId', params: { postId } });
    } catch {
      toast.error('Failed to update post. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Skeleton className="h-8 w-32 mb-6 rounded-full" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 text-center">
        <p className="text-muted-foreground">Post not found</p>
      </div>
    );
  }

  const isReview = post.postType === PostType.bookReview;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      <button
        onClick={() => navigate({ to: '/post/$postId', params: { postId } })}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Post
      </button>

      <div className="bg-card/90 backdrop-blur-sm rounded-3xl border border-border/60 shadow-card p-6 md:p-8">
        <h1 className="font-serif text-2xl text-foreground mb-6">
          Edit {isReview ? 'Book Review' : 'Journal Entry'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label className="mb-1.5 block font-medium">Title *</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title..."
              className="rounded-xl border-border/60"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="mb-1.5 block font-medium">Genre</Label>
              <Select value={genre ?? undefined} onValueChange={(v) => setGenre(v as Genre)}>
                <SelectTrigger className="rounded-xl border-border/60">
                  <SelectValue placeholder="Select genre..." />
                </SelectTrigger>
                <SelectContent>
                  {GENRES.map((g) => (
                    <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {isReview && (
              <div>
                <Label className="mb-1.5 block font-medium">Rating</Label>
                <div className="mt-2">
                  <StarRating value={rating} onChange={setRating} size="lg" />
                </div>
              </div>
            )}
          </div>

          <div>
            <Label className="mb-1.5 block font-medium">Content</Label>
            <RichTextEditor value={richText} onChange={setRichText} placeholder="Write your content here..." />
          </div>

          <MediaUploadSection
            mediaItems={mediaItems}
            onMediaChange={setMediaItems}
            onCoverImageChange={setCoverImage}
            coverImage={coverImage}
          />

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate({ to: '/post/$postId', params: { postId } })}
              className="flex-1 py-3 rounded-full border border-border text-sm font-medium hover:bg-accent transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updatePost.isPending}
              className="flex-1 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium shadow-rose hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
            >
              {updatePost.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {updatePost.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
