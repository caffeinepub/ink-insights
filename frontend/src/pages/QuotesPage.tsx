import { useState } from 'react';
import { useGetQuotes, useSaveQuote, useDeleteQuote } from '../hooks/useQueries';
import { Quote as QuoteIcon, Plus, Trash2, Loader2, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import type { Quote } from '../backend';

export default function QuotesPage() {
  const { data: quotes, isLoading } = useGetQuotes();
  const saveQuote = useSaveQuote();
  const deleteQuote = useDeleteQuote();

  const [showAddModal, setShowAddModal] = useState(false);
  const [quoteText, setQuoteText] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [quoteAuthor, setQuoteAuthor] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleSave = async () => {
    if (!quoteText.trim()) { toast.error('Please enter quote text'); return; }
    try {
      await saveQuote.mutateAsync({ text: quoteText, bookTitle, author: quoteAuthor });
      toast.success('Quote saved! 🌸');
      setShowAddModal(false);
      setQuoteText('');
      setBookTitle('');
      setQuoteAuthor('');
    } catch {
      toast.error('Failed to save quote');
    }
  };

  const handleDelete = async (quoteId: string) => {
    setDeletingId(quoteId);
    try {
      await deleteQuote.mutateAsync(quoteId);
      toast.success('Quote removed');
    } catch {
      toast.error('Failed to delete quote');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-foreground flex items-center gap-3">
            <QuoteIcon className="w-7 h-7 text-primary" />
            Favourite Quotes
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Your curated collection of literary gems</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-primary text-primary-foreground rounded-full px-5 py-2.5 text-sm font-medium shadow-rose hover:opacity-90 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          Add Quote
        </button>
      </div>

      {/* Divider */}
      <img src="/assets/generated/divider-rose.dim_800x80.png" alt="" className="w-full h-8 object-cover opacity-40 mb-8" />

      {/* Quotes Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : quotes && quotes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quotes.map((quote) => (
            <QuoteCard key={quote.quoteId} quote={quote} onDelete={handleDelete} isDeleting={deletingId === quote.quoteId} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <QuoteIcon className="w-12 h-12 text-primary/30 mx-auto mb-4" />
          <p className="font-serif text-xl text-muted-foreground mb-2">No quotes yet</p>
          <p className="text-sm text-muted-foreground mb-6">Save your favourite literary passages here</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-full px-6 py-2.5 text-sm font-medium shadow-rose hover:opacity-90 transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Your First Quote
          </button>
        </div>
      )}

      {/* Add Quote Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="rounded-3xl border-border/60 max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl flex items-center gap-2">
              <QuoteIcon className="w-5 h-5 text-primary" />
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
                value={quoteAuthor}
                onChange={(e) => setQuoteAuthor(e.target.value)}
                placeholder="Author name..."
                className="rounded-xl border-border/60"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <button
              onClick={() => setShowAddModal(false)}
              className="px-4 py-2 rounded-full border border-border text-sm hover:bg-accent transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saveQuote.isPending}
              className="px-6 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium shadow-rose hover:opacity-90 disabled:opacity-60 transition-all flex items-center gap-2"
            >
              {saveQuote.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <QuoteIcon className="w-3.5 h-3.5" />}
              Save Quote
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function QuoteCard({ quote, onDelete, isDeleting }: { quote: Quote; onDelete: (id: string) => void; isDeleting: boolean }) {
  return (
    <div className="bg-card/90 backdrop-blur-sm rounded-2xl border border-border/60 shadow-card p-5 group relative animate-fade-in">
      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onDelete(quote.quoteId)}
          disabled={isDeleting}
          className="p-1.5 rounded-full border border-destructive/30 hover:bg-destructive/10 transition-all"
        >
          {isDeleting ? <Loader2 className="w-3.5 h-3.5 text-destructive animate-spin" /> : <Trash2 className="w-3.5 h-3.5 text-destructive" />}
        </button>
      </div>

      <QuoteIcon className="w-6 h-6 text-primary/40 mb-3" />
      <p className="font-serif text-base text-foreground leading-relaxed italic mb-4">
        "{quote.text}"
      </p>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <BookOpen className="w-3.5 h-3.5" />
        <span className="font-medium text-foreground/70">{quote.bookTitle || 'Unknown'}</span>
        {quote.author && <span>— {quote.author}</span>}
      </div>
    </div>
  );
}
