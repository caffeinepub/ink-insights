import { useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetPost, useDeletePost, useGetCallerUserProfile } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { PostType } from '../backend';
import StarRating from '../components/StarRating';
import Lightbox from '../components/Lightbox';
import VideoPlayer from '../components/VideoPlayer';
import MusicPlayer from '../components/MusicPlayer';
import SaveQuoteModal from '../components/SaveQuoteModal';
import ConfirmDeleteDialog from '../components/ConfirmDeleteDialog';
import { genreLabel } from '../lib/genreUtils';
import { ArrowLeft, Edit2, Trash2, Quote, BookOpen, Feather, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function PostDetailPage() {
  const { postId } = useParams({ from: '/auth/post/$postId' });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: post, isLoading } = useGetPost(postId);
  const { data: userProfile } = useGetCallerUserProfile();
  const deletePost = useDeletePost();

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [showSaveQuote, setShowSaveQuote] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Skeleton className="h-8 w-32 mb-6 rounded-full" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 text-center">
        <p className="text-muted-foreground font-serif text-xl">Post not found</p>
        <button onClick={() => navigate({ to: '/' })} className="mt-4 text-primary hover:underline">← Back to Feed</button>
      </div>
    );
  }

  const isOwner = identity && post.author.toString() === identity.getPrincipal().toString();
  const isReview = post.postType === PostType.bookReview;

  // Use __kind__ discriminator from the RichMedia type
  const images = post.media.filter((m) => m.type.__kind__ === 'image');
  const videos = post.media.filter((m) => m.type.__kind__ === 'video');
  const music = post.media.find((m) => m.type.__kind__ === 'music');

  // Use ExternalBlob.getDirectURL() for media playback
  const coverUrl = post.coverImage ? post.coverImage.getDirectURL() : null;

  const imageUrls = images.map((m) => m.blob.getDirectURL());

  const handleDelete = async () => {
    try {
      await deletePost.mutateAsync(post.postId);
      toast.success('Post deleted');
      navigate({ to: '/' });
    } catch {
      toast.error('Failed to delete post');
    }
  };

  const formattedDate = new Date(Number(post.timestamp) / 1_000_000).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      <button onClick={() => navigate({ to: '/' })} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Feed
      </button>

      <article className="bg-card/90 backdrop-blur-sm rounded-3xl border border-border/60 shadow-card overflow-hidden">
        {/* Cover Image */}
        {coverUrl && (
          <div className="h-56 sm:h-72 overflow-hidden cursor-pointer" onClick={() => setLightboxIndex(-1)}>
            <img src={coverUrl} alt="Cover" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
          </div>
        )}

        <div className="p-6 md:p-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${isReview ? 'bg-primary/15 text-primary' : 'bg-accent text-accent-foreground'}`}>
                  {isReview ? <BookOpen className="w-3 h-3" /> : <Feather className="w-3 h-3" />}
                  {isReview ? 'Book Review' : 'Journal'}
                </span>
                {post.genre && (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border border-border/60">
                    {genreLabel(post.genre)}
                  </span>
                )}
              </div>
              <h1 className="font-serif text-3xl text-foreground leading-tight">{post.title || 'Untitled'}</h1>
              {isReview && post.rating && (
                <div className="mt-2">
                  <StarRating value={post.rating} onChange={() => {}} readonly size="md" />
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => setShowSaveQuote(true)}
                className="p-2 rounded-full border border-border hover:bg-accent transition-all"
                title="Save a quote"
              >
                <Quote className="w-4 h-4 text-muted-foreground" />
              </button>
              {isOwner && (
                <>
                  <button
                    onClick={() => navigate({ to: '/edit-post/$postId', params: { postId: post.postId } })}
                    className="p-2 rounded-full border border-border hover:bg-accent transition-all"
                    title="Edit post"
                  >
                    <Edit2 className="w-4 h-4 text-muted-foreground" />
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="p-2 rounded-full border border-destructive/30 hover:bg-destructive/10 transition-all"
                    title="Delete post"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Meta */}
          <div className="flex items-center gap-3 text-sm text-muted-foreground mb-6 pb-4 border-b border-border/40 flex-wrap">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {formattedDate}
            </span>
            {userProfile?.displayName && (
              <span>by <span className="text-foreground font-medium">{userProfile.displayName}</span></span>
            )}
          </div>

          {/* Music Player */}
          {music && (
            <div className="mb-6">
              <MusicPlayer src={music.blob.getDirectURL()} name={music.name} />
            </div>
          )}

          {/* Rich Text Content */}
          {post.richText && (
            <div
              className="prose prose-sm max-w-none text-foreground/90 leading-relaxed mb-6"
              dangerouslySetInnerHTML={{ __html: post.richText }}
            />
          )}

          {/* Image Gallery */}
          {imageUrls.length > 0 && (
            <div className="mb-6">
              <h3 className="font-serif text-lg text-foreground mb-3">Images</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {imageUrls.map((url, i) => (
                  <div
                    key={i}
                    className="aspect-square rounded-xl overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => setLightboxIndex(i)}
                  >
                    <img src={url} alt={`Image ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Videos */}
          {videos.length > 0 && (
            <div className="mb-6">
              <h3 className="font-serif text-lg text-foreground mb-3">Videos</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {videos.map((v, i) => {
                  const url = v.blob.getDirectURL();
                  return (
                    <div
                      key={i}
                      className="relative aspect-video rounded-xl overflow-hidden cursor-pointer bg-muted group"
                      onClick={() => setVideoUrl(url)}
                    >
                      <video src={url} className="w-full h-full object-cover" preload="metadata" />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
                        <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                          <div className="w-0 h-0 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-l-[14px] border-l-foreground ml-1" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </article>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox
          images={lightboxIndex === -1 ? (coverUrl ? [coverUrl] : imageUrls) : imageUrls}
          initialIndex={lightboxIndex === -1 ? 0 : lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      {/* Video Player */}
      {videoUrl && <VideoPlayer src={videoUrl} onClose={() => setVideoUrl(null)} />}

      {/* Save Quote Modal */}
      {showSaveQuote && (
        <SaveQuoteModal
          defaultBookTitle={post.title || ''}
          onClose={() => setShowSaveQuote(false)}
        />
      )}

      {/* Delete Confirm */}
      {showDeleteConfirm && (
        <ConfirmDeleteDialog
          title="Delete Post"
          description="Are you sure you want to delete this post? This action cannot be undone."
          onConfirm={handleDelete}
          onClose={() => setShowDeleteConfirm(false)}
          isLoading={deletePost.isPending}
        />
      )}
    </div>
  );
}
