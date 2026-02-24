import { type PostCommon, PostType } from '../backend';
import StarRating from './StarRating';
import { genreLabel } from '../lib/genreUtils';
import { BookOpen, Feather, Music, Image, Video } from 'lucide-react';

interface PostCardProps {
  post: PostCommon;
  onClick: () => void;
}

export default function PostCard({ post, onClick }: PostCardProps) {
  const isReview = post.postType === PostType.bookReview;

  // Use ExternalBlob.getDirectURL() for cover image
  const coverUrl = post.coverImage ? post.coverImage.getDirectURL() : null;

  // Find first image media item for thumbnail fallback
  const firstImage = !coverUrl
    ? post.media.find((m) => m.type.__kind__ === 'image')
    : null;
  const thumbnailUrl = coverUrl || (firstImage ? firstImage.blob.getDirectURL() : null);

  const hasMusic = post.media.some((m) => m.type.__kind__ === 'music');
  const imageCount = post.media.filter((m) => m.type.__kind__ === 'image').length;
  const videoCount = post.media.filter((m) => m.type.__kind__ === 'video').length;

  const excerpt = post.richText
    ? post.richText.replace(/<[^>]*>/g, '').slice(0, 120) + (post.richText.length > 120 ? '...' : '')
    : '';

  const formattedDate = new Date(Number(post.timestamp) / 1_000_000).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });

  return (
    <div
      onClick={onClick}
      className="bg-card/90 backdrop-blur-sm rounded-2xl border border-border/60 shadow-card hover:shadow-card-hover cursor-pointer overflow-hidden group transition-all duration-300 hover:-translate-y-1"
    >
      {/* Thumbnail */}
      {thumbnailUrl ? (
        <div className="h-40 overflow-hidden">
          <img
            src={thumbnailUrl}
            alt={post.title || 'Post cover'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      ) : (
        <div className={`h-32 flex items-center justify-center ${isReview ? 'bg-primary/10' : 'bg-accent/60'}`}>
          {isReview ? (
            <BookOpen className="w-10 h-10 text-primary/40" />
          ) : (
            <Feather className="w-10 h-10 text-accent-foreground/40" />
          )}
        </div>
      )}

      <div className="p-4">
        {/* Type & Genre badges */}
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${isReview ? 'bg-primary/15 text-primary' : 'bg-accent text-accent-foreground'}`}>
            {isReview ? <BookOpen className="w-3 h-3" /> : <Feather className="w-3 h-3" />}
            {isReview ? 'Review' : 'Journal'}
          </span>
          {post.genre && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border border-border/60">
              {genreLabel(post.genre)}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-serif text-lg text-foreground leading-snug mb-1 line-clamp-2 group-hover:text-primary transition-colors">
          {post.title || 'Untitled'}
        </h3>

        {/* Rating */}
        {isReview && post.rating && (
          <div className="mb-2">
            <StarRating value={post.rating} onChange={() => {}} readonly size="sm" />
          </div>
        )}

        {/* Excerpt */}
        {excerpt && (
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed mb-3">{excerpt}</p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/30">
          <span>{formattedDate}</span>
          <div className="flex items-center gap-2">
            {imageCount > 0 && <span className="flex items-center gap-0.5"><Image className="w-3 h-3" />{imageCount}</span>}
            {videoCount > 0 && <span className="flex items-center gap-0.5"><Video className="w-3 h-3" />{videoCount}</span>}
            {hasMusic && <Music className="w-3 h-3" />}
          </div>
        </div>
      </div>
    </div>
  );
}
