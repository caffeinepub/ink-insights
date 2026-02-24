import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { BookOpen, Feather, Quote, User, LogOut, Menu, X, Home } from 'lucide-react';

export default function NavigationBar() {
  const navigate = useNavigate();
  const { identity, clear } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const initials = (userProfile?.displayName || 'U').slice(0, 2).toUpperCase();
  const avatarUrl = userProfile?.avatarUrls?.[0] ?? '';

  const navLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/create-review', label: 'Review', icon: BookOpen },
    { to: '/create-journal', label: 'Journal', icon: Feather },
    { to: '/quotes', label: 'Quotes', icon: Quote },
  ];

  return (
    <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-md border-b border-border/50 shadow-xs">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => navigate({ to: '/' })}
          className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
        >
          <img
            src="/assets/generated/ink-insights-logo.dim_400x400.png"
            alt="Ink & Insights logo"
            className="w-9 h-9 object-contain"
          />
          <span className="font-script text-xl text-primary hidden sm:block">Ink &amp; Insights</span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <button
              key={to}
              onClick={() => navigate({ to: to as '/' })}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* Avatar Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="rounded-full ring-2 ring-border hover:ring-primary/50 transition-all">
                <Avatar className="w-9 h-9">
                  <AvatarImage src={avatarUrl} />
                  <AvatarFallback className="bg-primary/20 text-primary font-serif text-sm">{initials}</AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-2xl border-border/60">
              <div className="px-3 py-2 border-b border-border/40">
                <p className="font-medium text-sm text-foreground">{userProfile?.displayName || 'Reader'}</p>
                <p className="text-xs text-muted-foreground truncate">{identity?.getPrincipal().toString().slice(0, 16)}...</p>
              </div>
              <DropdownMenuItem onClick={() => navigate({ to: '/profile' })} className="gap-2 cursor-pointer">
                <User className="w-4 h-4" /> Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate({ to: '/quotes' })} className="gap-2 cursor-pointer">
                <Quote className="w-4 h-4" /> My Quotes
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="gap-2 cursor-pointer text-destructive focus:text-destructive">
                <LogOut className="w-4 h-4" /> Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 rounded-full hover:bg-accent transition-all"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border/40 bg-card/95 backdrop-blur-md px-4 py-3 space-y-1">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <button
              key={to}
              onClick={() => { navigate({ to: to as '/' }); setMobileOpen(false); }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-all text-left"
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
