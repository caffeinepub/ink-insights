import { useState, useMemo } from 'react';
import { useGetAllPosts } from '../hooks/useQueries';
import { Genre, PostType } from '../backend';
import PostCard from './PostCard';
import SearchBar from './SearchBar';
import GenreChip from './GenreChip';
import { useNavigate } from '@tanstack/react-router';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, Feather, X } from 'lucide-react';

const GENRES = [
  { value: Genre.fantasy, label: 'Fantasy' },
  { value: Genre.romance, label: 'Romance' },
  { value: Genre.mystery, label: 'Mystery' },
  { value: Genre.scifi, label: 'Sci-Fi' },
  { value: Genre.nonFiction, label: 'Non-Fiction' },
  { value: Genre.horror, label: 'Horror' },
  { value: Genre.historical, label: 'Historical' },
];

/** Strip HTML tags for plain-text search matching */
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function PostFeed() {
  const { data: posts, isLoading } = useGetAllPosts();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<Genre[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'reviews' | 'journals'>('all');

  const toggleGenre = (genre: Genre) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedGenres([]);
    setActiveTab('all');
  };

  const filtered = useMemo(() => {
    if (!posts) return [];
    const searchLower = search.toLowerCase().trim();

    return posts.filter((post) => {
      // Tab filter
      const matchesTab =
        activeTab === 'all' ||
        (activeTab === 'reviews' && post.postType === PostType.bookReview) ||
        (activeTab === 'journals' && post.postType === PostType.journal);

      if (!matchesTab) return false;

      // Genre filter
      const matchesGenre =
        selectedGenres.length === 0 ||
        (post.genre != null && selectedGenres.includes(post.genre as Genre));

      if (!matchesGenre) return false;

      // Search filter (case-insensitive, matches title or body text)
      if (!searchLower) return true;

      const titleMatch = post.title?.toLowerCase().includes(searchLower) ?? false;
      const bodyText = post.richText ? stripHtml(post.richText).toLowerCase() : '';
      const bodyMatch = bodyText.includes(searchLower);

      return titleMatch || bodyMatch;
    });
  }, [posts, search, selectedGenres, activeTab]);

  const hasFilters = search.trim() !== '' || selectedGenres.length > 0 || activeTab !== 'all';

  return (
    <div>
      {/* Search Bar */}
      <div className="mb-4">
        <SearchBar value={search} onChange={setSearch} />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {[
          { key: 'all', label: 'All Posts' },
          { key: 'reviews', label: 'Reviews', icon: BookOpen },
          { key: 'journals', label: 'Journals', icon: Feather },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as typeof activeTab)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === key
                ? 'bg-primary text-primary-foreground shadow-rose'
                : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
            }`}
          >
            {Icon && <Icon className="w-3.5 h-3.5" />}
            {label}
          </button>
        ))}
      </div>

      {/* Genre Chips */}
      <div className="flex flex-wrap gap-2 mb-6">
        {GENRES.map((g) => (
          <GenreChip
            key={g.value}
            label={g.label}
            selected={selectedGenres.includes(g.value)}
            onClick={() => toggleGenre(g.value)}
          />
        ))}
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 px-3 py-1 rounded-full text-sm text-muted-foreground hover:text-foreground border border-dashed border-border hover:border-primary/40 transition-all"
          >
            <X className="w-3 h-3" /> Clear
          </button>
        )}
      </div>

      {/* Posts Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((post) => (
            <PostCard
              key={post.postId}
              post={post}
              onClick={() => navigate({ to: '/post/$postId', params: { postId: post.postId } })}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-primary/30 mx-auto mb-4" />
          <p className="font-serif text-xl text-muted-foreground mb-2">
            {hasFilters ? 'No posts match your filters' : 'No posts yet'}
          </p>
          <p className="text-sm text-muted-foreground">
            {hasFilters
              ? 'Try adjusting your search or clearing the filters'
              : 'Be the first to share a review or journal!'}
          </p>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="mt-4 text-sm text-primary hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
