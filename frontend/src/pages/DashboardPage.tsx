import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import PostFeed from '../components/PostFeed';
import ProfileSetupModal from '../components/ProfileSetupModal';
import { Feather, BookOpen } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';

export default function DashboardPage() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading, isFetched } = useGetCallerUserProfile();
  const navigate = useNavigate();
  const isAuthenticated = !!identity;

  const showProfileSetup = isAuthenticated && !isLoading && isFetched && userProfile === null;

  const greeting = userProfile?.displayName
    ? `Welcome back, ${userProfile.displayName}! 🌸`
    : 'Welcome to Ink & Insights 🌸';

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Welcome Banner */}
      <div className="mb-8 bg-card/80 backdrop-blur-sm rounded-3xl p-6 border border-border/60 shadow-card animate-fade-in">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-foreground mb-1">{greeting}</h1>
            <p className="text-muted-foreground text-sm">
              {userProfile?.bio || 'Share your literary adventures with the world.'}
            </p>
          </div>
          <div className="flex gap-3 flex-shrink-0">
            <button
              onClick={() => navigate({ to: '/create-review' })}
              className="flex items-center gap-2 bg-primary text-primary-foreground rounded-full px-5 py-2.5 text-sm font-medium shadow-rose hover:opacity-90 active:scale-95 transition-all"
            >
              <BookOpen className="w-4 h-4" />
              New Review
            </button>
            <button
              onClick={() => navigate({ to: '/create-journal' })}
              className="flex items-center gap-2 bg-accent text-accent-foreground rounded-full px-5 py-2.5 text-sm font-medium border border-border hover:bg-accent/80 active:scale-95 transition-all"
            >
              <Feather className="w-4 h-4" />
              New Journal
            </button>
          </div>
        </div>
      </div>

      {/* Post Feed */}
      <PostFeed />

      {/* Profile Setup Modal */}
      {showProfileSetup && <ProfileSetupModal />}
    </div>
  );
}
