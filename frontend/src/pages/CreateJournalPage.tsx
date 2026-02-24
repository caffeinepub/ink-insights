import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCreatePost } from '../hooks/useQueries';
import { PostType, Genre, type RichMedia, ExternalBlob } from '../backend';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import RichTextEditor from '../components/RichTextEditor';
import MediaUploadSection from '../components/MediaUploadSection';
import TagInput from '../components/TagInput';
import { toast } from 'sonner';
import { Feather, ArrowLeft, Loader2 } from 'lucide-react';

const GENRES = [
  { value: Genre.fantasy, label: 'Fantasy' },
  { value: Genre.romance, label: 'Romance' },
  { value: Genre.mystery, label: 'Mystery' },
  { value: Genre.scifi, label: 'Sci-Fi' },
  { value: Genre.nonFiction, label: 'Non-Fiction' },
  { value: Genre.horror, label: 'Horror' },
  { value: Genre.historical, label: 'Historical' },
];

export default function CreateJournalPage() {
  const navigate = useNavigate();
  const createPost = useCreatePost();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState<Genre | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [theme, setTheme] = useState('');
  const [characters, setCharacters] = useState<string[]>([]);
  const [pov, setPov] = useState('');
  const [mediaItems, setMediaItems] = useState<RichMedia[]>([]);
  const [coverImage, setCoverImage] = useState<ExternalBlob | null>(null);

  const buildRichText = () => {
    const sections: string[] = [];
    if (startDate || endDate) {
      sections.push(`<p><strong>📅 Reading Period:</strong> ${startDate || '?'} → ${endDate || '?'}</p>`);
    }
    if (author) sections.push(`<p><strong>✍️ Author:</strong> ${author}</p>`);
    if (theme) sections.push(`<p><strong>🎭 Theme:</strong> ${theme}</p>`);
    if (characters.length > 0) {
      sections.push(`<p><strong>👥 Main Characters:</strong> ${characters.join(', ')}</p>`);
    }
    if (pov) sections.push(`<hr/><p><strong>📖 Reader's Point of View:</strong></p>${pov}`);
    return sections.join('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { toast.error('Please enter a journal title'); return; }

    try {
      const richText = buildRichText();
      const postId = await createPost.mutateAsync({
        postType: PostType.journal,
        genre,
        rating: null,
        title: title.trim(),
        richText: richText || null,
        coverImage,
        media: mediaItems,
      });
      toast.success('Journal entry posted! 🌸');
      navigate({ to: '/post/$postId', params: { postId } });
    } catch {
      toast.error('Failed to create journal entry. Please try again.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      <button onClick={() => navigate({ to: '/' })} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Feed
      </button>

      <div className="bg-card/90 backdrop-blur-sm rounded-3xl border border-border/60 shadow-card p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
            <Feather className="w-5 h-5 text-accent-foreground" />
          </div>
          <div>
            <h1 className="font-serif text-2xl text-foreground">New Journal Entry</h1>
            <p className="text-sm text-muted-foreground">Document your reading journey</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="mb-1.5 block font-medium">Journal Title *</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title of your journal..."
                className="rounded-xl border-border/60"
                required
              />
            </div>
            <div>
              <Label className="mb-1.5 block font-medium">Book Author</Label>
              <Input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author's name..."
                className="rounded-xl border-border/60"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="mb-1.5 block font-medium">Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="rounded-xl border-border/60"
              />
            </div>
            <div>
              <Label className="mb-1.5 block font-medium">End Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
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
              <Label className="mb-1.5 block font-medium">Theme of Story</Label>
              <Input
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="e.g., Love, Redemption, Adventure..."
                className="rounded-xl border-border/60"
              />
            </div>
          </div>

          <div>
            <Label className="mb-1.5 block font-medium">Main Characters</Label>
            <TagInput tags={characters} onChange={setCharacters} placeholder="Type a name and press Enter..." />
          </div>

          <div>
            <Label className="mb-1.5 block font-medium">Reader's Point of View</Label>
            <RichTextEditor value={pov} onChange={setPov} placeholder="Share your thoughts, feelings, and insights about this book..." />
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
              {createPost.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Feather className="w-4 h-4" />}
              {createPost.isPending ? 'Posting...' : 'Post Journal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
