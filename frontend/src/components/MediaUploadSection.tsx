import { useRef, useState } from 'react';
import { type RichMedia, ExternalBlob } from '../backend';
import { Image, Video, Music, X, Upload, Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

interface MediaUploadSectionProps {
  mediaItems: RichMedia[];
  onMediaChange: (items: RichMedia[]) => void;
  coverImage: ExternalBlob | null;
  onCoverImageChange: (img: ExternalBlob | null) => void;
}

function fileToUint8Array(file: File): Promise<Uint8Array<ArrayBuffer>> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(new Uint8Array(e.target?.result as ArrayBuffer));
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

/** Safely converts any Uint8Array (including SharedArrayBuffer-backed) to an object URL */
function toSafeObjectUrl(bytes: Uint8Array, mimeType: string): string {
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  const blob = new Blob([copy], { type: mimeType });
  return URL.createObjectURL(blob);
}

/** Get a preview URL from an ExternalBlob */
function getBlobPreviewUrl(blob: ExternalBlob, mimeType: string): string {
  try {
    return blob.getDirectURL();
  } catch {
    return '';
  }
}

export default function MediaUploadSection({ mediaItems, onMediaChange, coverImage, onCoverImageChange }: MediaUploadSectionProps) {
  const { identity } = useInternetIdentity();
  const imageRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);
  const musicRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<string | null>(null);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading('cover');
    try {
      const bytes = await fileToUint8Array(file);
      const externalBlob = ExternalBlob.fromBytes(bytes);
      onCoverImageChange(externalBlob);
    } finally {
      setUploading(null);
      e.target.value = '';
    }
  };

  const handleMediaUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'image' | 'video' | 'music'
  ) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(kind);
    try {
      const principal = identity?.getPrincipal();
      if (!principal) throw new Error('Not authenticated');

      const newItems: RichMedia[] = await Promise.all(
        files.map(async (file) => {
          const bytes = await fileToUint8Array(file);
          const externalBlob = ExternalBlob.fromBytes(bytes);

          let type: RichMedia['type'];
          if (kind === 'image') {
            type = { __kind__: 'image', image: { resolution: undefined } };
          } else if (kind === 'video') {
            type = {
              __kind__: 'video',
              video: {
                resolution: undefined,
                playbackSpeed: undefined,
                duration: undefined,
                subtitles: undefined,
              },
            };
          } else {
            type = {
              __kind__: 'music',
              music: {
                duration: undefined,
                bitrate: undefined,
                album: undefined,
                artist: undefined,
                genre: undefined,
              },
            };
          }

          return {
            mediaId: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            type,
            blob: externalBlob,
            name: file.name,
            metadata: undefined,
            uploadedBy: principal,
            uploadTimestamp: BigInt(Date.now()) * BigInt(1_000_000),
            isActive: true,
          } as RichMedia;
        })
      );
      onMediaChange([...mediaItems, ...newItems]);
    } finally {
      setUploading(null);
      e.target.value = '';
    }
  };

  const removeMedia = (mediaId: string) => {
    onMediaChange(mediaItems.filter((m) => m.mediaId !== mediaId));
  };

  const images = mediaItems.filter((m) => m.type.__kind__ === 'image');
  const videos = mediaItems.filter((m) => m.type.__kind__ === 'video');
  const musicItems = mediaItems.filter((m) => m.type.__kind__ === 'music');

  const coverUrl = coverImage ? getBlobPreviewUrl(coverImage, 'image/jpeg') : null;

  return (
    <div className="space-y-4">
      <Label className="block font-medium text-base">Media Attachments</Label>

      {/* Cover Image */}
      <div className="border border-dashed border-border/60 rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium flex items-center gap-1.5">
            <Image className="w-4 h-4 text-primary" /> Cover Image
          </span>
          <button
            type="button"
            onClick={() => coverRef.current?.click()}
            className="text-xs text-primary hover:underline flex items-center gap-1"
          >
            {uploading === 'cover' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
            {coverImage ? 'Change' : 'Upload'}
          </button>
        </div>
        {coverUrl && (
          <div className="relative inline-block">
            <img src={coverUrl} alt="Cover" className="h-24 w-auto rounded-lg object-cover" />
            <button
              type="button"
              onClick={() => onCoverImageChange(null)}
              className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground rounded-full p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
        <input ref={coverRef} type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
      </div>

      {/* Images */}
      <div className="border border-dashed border-border/60 rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium flex items-center gap-1.5">
            <Image className="w-4 h-4 text-primary" /> Images ({images.length})
          </span>
          <button
            type="button"
            onClick={() => imageRef.current?.click()}
            className="text-xs text-primary hover:underline flex items-center gap-1"
          >
            {uploading === 'image' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
            Add Images
          </button>
        </div>
        {images.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {images.map((img) => {
              const url = getBlobPreviewUrl(img.blob, 'image/jpeg');
              return (
                <div key={img.mediaId} className="relative">
                  {url ? (
                    <img src={url} alt={img.name} className="h-16 w-16 object-cover rounded-lg" />
                  ) : (
                    <div className="h-16 w-16 bg-muted rounded-lg flex items-center justify-center">
                      <Image className="w-5 h-5 text-muted-foreground" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeMedia(img.mediaId)}
                    className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
        <input ref={imageRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleMediaUpload(e, 'image')} />
      </div>

      {/* Videos */}
      <div className="border border-dashed border-border/60 rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium flex items-center gap-1.5">
            <Video className="w-4 h-4 text-primary" /> Videos ({videos.length})
          </span>
          <button
            type="button"
            onClick={() => videoRef.current?.click()}
            className="text-xs text-primary hover:underline flex items-center gap-1"
          >
            {uploading === 'video' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
            Add Videos
          </button>
        </div>
        {videos.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {videos.map((v) => (
              <div key={v.mediaId} className="relative">
                <div className="h-16 w-28 bg-muted rounded-lg flex flex-col items-center justify-center gap-1 px-2">
                  <Video className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                  <span className="text-xs text-muted-foreground truncate w-full text-center">{v.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeMedia(v.mediaId)}
                  className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
        <input ref={videoRef} type="file" accept="video/*" multiple className="hidden" onChange={(e) => handleMediaUpload(e, 'video')} />
      </div>

      {/* Music */}
      <div className="border border-dashed border-border/60 rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium flex items-center gap-1.5">
            <Music className="w-4 h-4 text-primary" /> Background Music {musicItems.length > 0 ? '(1)' : ''}
          </span>
          {musicItems.length === 0 && (
            <button
              type="button"
              onClick={() => musicRef.current?.click()}
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              {uploading === 'music' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
              Add Music
            </button>
          )}
        </div>
        {musicItems.length > 0 && (
          <div className="flex items-center gap-2 bg-secondary rounded-lg px-3 py-2">
            <Music className="w-4 h-4 text-primary flex-shrink-0" />
            <span className="text-sm text-foreground/80 truncate flex-1">{musicItems[0].name}</span>
            <button
              type="button"
              onClick={() => removeMedia(musicItems[0].mediaId)}
              className="text-muted-foreground hover:text-destructive transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <input ref={musicRef} type="file" accept="audio/*" className="hidden" onChange={(e) => handleMediaUpload(e, 'music')} />
      </div>
    </div>
  );
}
