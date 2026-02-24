import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCreatePost } from '../hooks/useQueries';
import { PostType, Genre, type RichMedia, ExternalBlob } from '../backend';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import StarRating from '../components/StarRating';
import RichTextEditor from '../components/RichTextEditor';
import MediaUploadSection from '../components/MediaUploadSection';
import { toast } from 'sonner';
import { BookOpen, ArrowLeft, Loader2 } from 'lucide-react';

const GENRES = [
  { value: Genre.fantasy, label: 'Fantasy' },
  { value: Genre.romance, label: 'Romance' },
  { value: Genre.mystery, label: 'Mystery' },
  { value: Genre.scifi, label: 'Sci-Fi' },
  { value: Genre.nonFiction, label: 'Non-Fiction' },
  { value: Genre.horror, label: 'Horror' },
  { value: Genre.historical, label: 'Historical' },
];

export default function CreateReviewPage() {
  const navigate = useNavigate();
  const createPost = useCreatePost();

  const [bookName, setBookName] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [genre, setGenre] = useState<Genre | null>(null);
  const [rating, setRating] = useState(0);
  const [richText, setRichText] = useState('');
  const [mediaItems, setMediaItems] = useState<RichMedia[]>([]);
  const [coverImage, setCoverImage] = useState<ExternalBlob | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookName.trim()) { toast.error('Please enter a book name'); return; }
    if (rating === 0) { toast.error('Please select a rating'); return; }

    try {
      const postId = await createPost.mutateAsync({
        postType: PostType.bookReview,
        genre,
        rating,
        title: bookName.trim(),
        richText: richText || null,
        coverImage,
        media: mediaItems,
      });
      toast.success('Review posted! 🌸');
      navigate({ to: '/post/$postId', params: { postId } });
    } catch {
      toast.error('Failed to create review. Please try again.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      <button onClick={() => navigate({ to: '/' })} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Feed
      </button>

      <div className="bg-card/90 backdrop-blur-sm rounded-3xl border border-border/60 shadow-card p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-serif text-2xl text-foreground">New Book Review</h1>
            <p className="text-sm text-muted-foreground">Share your thoughts on a book</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="mb-1.5 block font-medium">Book Name *</Label>
              <Input
                value={bookName}
                onChange={(e) => setBookName(e.target.value)}
                placeholder="Enter book title..."
                className="rounded-xl border-border/60"
                required
              />
            </div>
            <div>
              <Label className="mb-1.5 block font-medium">Author Name</Label>
              <Input
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Author's name..."
                className="rounded-xl border-border/60"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="mb-1.5 block font-medium">Genre</Label>
              <Select onValueChange={(v) => setGenre(v as Genre)}>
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
            <div>
              <Label className="mb-1.5 block font-medium">Rating *</Label>
              <div className="mt-2">
                <StarRating value={rating} onChange={setRating} size="lg" />
              </div>
            </div>
          </div>

          <div>
            <Label className="mb-1.5 block font-medium">Your Review</Label>
            <RichTextEditor value={richText} onChange={setRichText} placeholder="Write your review here..." />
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
              onClick={() => navigate({ to: '/' })}
              className="flex-1 py-3 rounded-full border border-border text-sm font-medium hover:bg-accent transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createPost.isPending}
              className="flex-1 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium shadow-rose hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
            >
              {createPost.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
              {createPost.isPending ? 'Posting...' : 'Post Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
