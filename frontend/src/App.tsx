import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet, redirect } from '@tanstack/react-router';
import { Toaster } from '@/components/ui/sonner';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import WelcomePage from './pages/WelcomePage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import CreateReviewPage from './pages/CreateReviewPage';
import CreateJournalPage from './pages/CreateJournalPage';
import PostDetailPage from './pages/PostDetailPage';
import EditPostPage from './pages/EditPostPage';
import QuotesPage from './pages/QuotesPage';
import NavigationBar from './components/NavigationBar';

function Layout() {
  const { identity } = useInternetIdentity();
  if (!identity) return <Outlet />;
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundImage: 'url(/assets/generated/pink-texture-bg.dim_1920x1080.png)', backgroundSize: 'cover', backgroundAttachment: 'fixed', backgroundPosition: 'center' }}>
      <NavigationBar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground border-t border-border/40 bg-card/80 backdrop-blur-sm">
        <p>
          © {new Date().getFullYear()} Ink &amp; Insights — Built with{' '}
          <span className="text-primary">♥</span> using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'ink-insights')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline font-medium"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}

function PublicLayout() {
  return (
    <div className="min-h-screen" style={{ backgroundImage: 'url(/assets/generated/pink-texture-bg.dim_1920x1080.png)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <Outlet />
    </div>
  );
}

const rootRoute = createRootRoute({ component: () => <Outlet /> });

const publicRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'public',
  component: PublicLayout,
});

const welcomeRoute = createRoute({
  getParentRoute: () => publicRoute,
  path: '/welcome',
  component: WelcomePage,
});

const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'auth',
  component: Layout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/',
  component: DashboardPage,
});

const profileRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/profile',
  component: ProfilePage,
});

const createReviewRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/create-review',
  component: CreateReviewPage,
});

const createJournalRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/create-journal',
  component: CreateJournalPage,
});

const postDetailRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/post/$postId',
  component: PostDetailPage,
});

const editPostRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/edit-post/$postId',
  component: EditPostPage,
});

const quotesRoute = createRoute({
  getParentRoute: () => authRoute,
  path: '/quotes',
  component: QuotesPage,
});

const routeTree = rootRoute.addChildren([
  publicRoute.addChildren([welcomeRoute]),
  authRoute.addChildren([
    dashboardRoute,
    profileRoute,
    createReviewRoute,
    createJournalRoute,
    postDetailRoute,
    editPostRoute,
    quotesRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

function AppInner() {
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundImage: 'url(/assets/generated/pink-texture-bg.dim_1920x1080.png)', backgroundSize: 'cover' }}>
        <div className="text-center">
          <img src="/assets/generated/ink-insights-logo.dim_400x400.png" alt="Ink & Insights" className="w-24 h-24 mx-auto mb-4 animate-pulse" />
          <p className="font-serif text-xl text-primary">Loading...</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return <WelcomePage />;
  }

  return (
    <>
      <RouterProvider router={router} />
      <Toaster richColors position="top-right" />
    </>
  );
}

export default function App() {
  return (
    <>
      <AppInner />
      <Toaster richColors position="top-right" />
    </>
  );
}
