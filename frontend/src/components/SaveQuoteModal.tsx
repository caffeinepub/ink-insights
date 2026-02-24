import { useState } from 'react';
import { useSaveQuote } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Quote, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface SaveQuoteModalProps {
  defaultBookTitle?: string;
  defaultAuthor?: string;
  onClose: () => void;
}

export default function SaveQuoteModal({ defaultBookTitle = '', defaultAuthor = '', onClose }: SaveQuoteModalProps) {
  const saveQuote = useSaveQuote();
  const [quoteText, setQuoteText] = useState('');
  const [bookTitle, setBookTitle] = useState(defaultBookTitle);
  const [author, setAuthor] = useState(defaultAuthor);

  const handleSave = async () => {
    if (!quoteText.trim()) {
      toast.error('Please enter quote text');
      return;
    }
    try {
      await saveQuote.mutateAsync({ text: quoteText, bookTitle, author });
      toast.success('Quote saved! 🌸');
      onClose();
    } catch {
      toast.error('Failed to save quote');
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="rounded-3xl border-border/60 max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl flex items-center gap-2">
            <Quote className="w-5 h-5 text-primary" />
            Save a Quote
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label className="mb-1.5 block font-medium">Quote Text *</Label>
            <Textarea
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              placeholder="Enter the quote..."
              rows={4}
              className="rounded-xl border-border/60 resize-none"
              autoFocus
            />
          </div>
          <div>
            <Label className="mb-1.5 block font-medium">Book / Source</Label>
            <Input
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              placeholder="Book title..."
              className="rounded-xl border-border/60"
            />
          </div>
          <div>
            <Label className="mb-1.5 block font-medium">Author</Label>
            <Input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author name..."
              className="rounded-xl border-border/60"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-border text-sm hover:bg-accent transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saveQuote.isPending}
            className="px-6 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium shadow-rose hover:opacity-90 disabled:opacity-60 transition-all flex items-center gap-2"
          >
            {saveQuote.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Quote className="w-3.5 h-3.5" />}
            Save Quote
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
