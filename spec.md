# Specification

## Summary
**Goal:** Fix three broken core features in Ink & Insights: audio/video playback, post save/update, and the search bar.

**Planned changes:**
- Fix audio and video upload and playback so that files uploaded via MediaUploadSection are correctly stored in the backend and played back through MusicPlayer and VideoPlayer components on PostDetailPage with working controls (play/pause, seek, mute)
- Fix post creation and editing so that CreateReviewPage, CreateJournalPage, and EditPostPage correctly call backend mutations, persist all fields, redirect to the post detail page on success, show toast notifications, and invalidate the React Query cache so the feed updates immediately
- Fix the search bar in PostFeed so that typing filters posts in real time by title, author name, and body text (case-insensitive), combining correctly with active genre chip filters and tab filters (All / Reviews / Journals), and showing a "No results found" empty state when there are no matches

**User-visible outcome:** Users can upload and play back audio and video in posts, successfully create and edit posts with immediate feed updates, and filter posts using the search bar in combination with genre and tab filters.
