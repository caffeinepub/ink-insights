import { useState, useRef } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useSaveCallerUserProfile, useGetAllPosts } from '../hooks/useQueries';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Camera, Edit2, Save, X, BookOpen, Feather, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import PostCard from '../components/PostCard';
import { useNavigate } from '@tanstack/react-router';

export default function ProfilePage() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading } = useGetCallerUserProfile();
  const { data: allPosts } = useGetAllPosts();
  const saveProfile = useSaveCallerUserProfile();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const myPosts = allPosts?.filter(
    (p) => p.author.toString() === identity?.getPrincipal().toString()
  ) ?? [];

  const startEditing = () => {
    setDisplayName(userProfile?.displayName ?? '');
    setBio(userProfile?.bio ?? '');
    setAvatarUrl(userProfile?.avatarUrls?.[0] ?? '');
    setIsEditing(true);
  };

  const cancelEditing = () => setIsEditing(false);

  const handleSave = async () => {
    if (!identity) return;
    try {
      await saveProfile.mutateAsync({
        principal: identity.getPrincipal(),
        displayName,
        bio,
        avatarUrls: avatarUrl ? [avatarUrl] : (userProfile?.avatarUrls ?? []),
        postIds: userProfile?.postIds ?? [],
        followers: userProfile?.followers ?? [],
        following: userProfile?.following ?? [],
        createdAt: userProfile?.createdAt ?? BigInt(0),
        updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
      });
      toast.success('Profile saved!');
      setIsEditing(false);
    } catch {
      toast.error('Failed to save profile');
    }
  };

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatarUrl(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  const initials = (userProfile?.displayName || 'U').slice(0, 2).toUpperCase();
  const currentAvatarUrl = isEditing ? avatarUrl : (userProfile?.avatarUrls?.[0] ?? '');

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      {/* Profile Card */}
      <div className="bg-card/90 backdrop-blur-sm rounded-3xl border border-border/60 shadow-card overflow-hidden mb-8">
        {/* Header Banner */}
        <div className="h-32 bg-gradient-to-r from-primary/20 via-accent/30 to-primary/10 relative">
          <img src="/assets/generated/divider-rose.dim_800x80.png" alt="" className="absolute bottom-0 left-0 right-0 w-full h-8 object-cover opacity-30" />
        </div>

        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="flex items-end justify-between -mt-12 mb-4">
            <div className="relative">
              <Avatar className="w-24 h-24 border-4 border-card shadow-rose">
                <AvatarImage src={currentAvatarUrl} />
                <AvatarFallback className="bg-primary/20 text-primary font-serif text-2xl">{initials}</AvatarFallback>
              </Avatar>
              {isEditing && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 bg-primary text-primary-foreground rounded-full p-1.5 shadow-sm hover:opacity-90"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              )}
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarFile} />
            </div>

            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <button
                    onClick={cancelEditing}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-border text-sm hover:bg-accent transition-all"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saveProfile.isPending}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm shadow-rose hover:opacity-90 disabled:opacity-60 transition-all"
                  >
                    {saveProfile.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    {saveProfile.isPending ? 'Saving...' : 'Save'}
                  </button>
                </>
              ) : (
                <button
                  onClick={startEditing}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-border text-sm hover:bg-accent transition-all"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Profile Info */}
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <Label className="mb-1.5 block font-medium text-sm">Display Name</Label>
                <Input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name..."
                  className="rounded-xl border-border/60"
                />
              </div>
              <div>
                <Label className="mb-1.5 block font-medium text-sm">Bio</Label>
                <Textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  rows={3}
                  className="rounded-xl border-border/60 resize-none"
                />
              </div>
            </div>
          ) : (
            <div>
              <h2 className="font-serif text-2xl text-foreground mb-1">{userProfile?.displayName || 'Reader'}</h2>
              {userProfile?.bio && (
                <p className="text-sm text-muted-foreground leading-relaxed">{userProfile.bio}</p>
              )}
            </div>
          )}

          {/* Stats */}
          {!isEditing && (
            <div className="flex gap-6 mt-4 pt-4 border-t border-border/40">
              <div className="text-center">
                <p className="font-serif text-xl text-foreground">{myPosts.length}</p>
                <p className="text-xs text-muted-foreground">Posts</p>
              </div>
              <div className="text-center">
                <p className="font-serif text-xl text-foreground">
                  {myPosts.filter((p) => p.postType === 'bookReview').length}
                </p>
                <p className="text-xs text-muted-foreground">Reviews</p>
              </div>
              <div className="text-center">
                <p className="font-serif text-xl text-foreground">
                  {myPosts.filter((p) => p.postType === 'journal').length}
                </p>
                <p className="text-xs text-muted-foreground">Journals</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* My Posts */}
      {!isEditing && (
        <div>
          <h3 className="font-serif text-xl text-foreground mb-4">My Posts</h3>
          {myPosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {myPosts.map((post) => (
                <PostCard
                  key={post.postId}
                  post={post}
                  onClick={() => navigate({ to: '/post/$postId', params: { postId: post.postId } })}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-card/60 rounded-2xl border border-border/40">
              <BookOpen className="w-10 h-10 text-primary/30 mx-auto mb-3" />
              <p className="font-serif text-lg text-muted-foreground mb-1">No posts yet</p>
              <p className="text-sm text-muted-foreground mb-4">Start sharing your reading journey!</p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => navigate({ to: '/create-review' })}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm shadow-rose hover:opacity-90 transition-all"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Write a Review
                </button>
                <button
                  onClick={() => navigate({ to: '/create-journal' })}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-border text-sm hover:bg-accent transition-all"
                >
                  <Feather className="w-3.5 h-3.5" /> New Journal
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
