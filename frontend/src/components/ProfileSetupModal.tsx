import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Feather, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfileSetupModal() {
  const { identity } = useInternetIdentity();
  const saveProfile = useSaveCallerUserProfile();
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [open, setOpen] = useState(true);

  const handleSave = async () => {
    if (!displayName.trim()) {
      toast.error('Please enter your name');
      return;
    }
    if (!identity) return;
    try {
      await saveProfile.mutateAsync({
        principal: identity.getPrincipal(),
        displayName: displayName.trim(),
        bio: bio.trim(),
        avatarUrls: [],
        postIds: [],
        followers: [],
        following: [],
        createdAt: BigInt(0),
        updatedAt: BigInt(0),
      });
      toast.success(`Welcome, ${displayName}! 🌸`);
      setOpen(false);
    } catch {
      toast.error('Failed to save profile');
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="rounded-3xl border-border/60 max-w-md"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex justify-center mb-2">
            <div className="w-14 h-14 rounded-full bg-primary/15 flex items-center justify-center">
              <Feather className="w-7 h-7 text-primary" />
            </div>
          </div>
          <DialogTitle className="font-serif text-2xl text-center">Welcome to Ink &amp; Insights!</DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">
            Let's set up your reader profile to get started.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label className="mb-1.5 block font-medium">Your Name *</Label>
            <Input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="How should we call you?"
              className="rounded-xl border-border/60"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
          </div>
          <div>
            <Label className="mb-1.5 block font-medium">Bio <span className="text-muted-foreground font-normal">(optional)</span></Label>
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about your reading tastes..."
              rows={3}
              className="rounded-xl border-border/60 resize-none"
            />
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saveProfile.isPending || !displayName.trim()}
          className="w-full py-3 rounded-full bg-primary text-primary-foreground font-medium shadow-rose hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
        >
          {saveProfile.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Feather className="w-4 h-4" />
          )}
          {saveProfile.isPending ? 'Saving...' : 'Start Reading'}
        </button>
      </DialogContent>
    </Dialog>
  );
}
