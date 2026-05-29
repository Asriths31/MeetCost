import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { theme } from './theme/theme';
import { useMeetingStore, selectActiveTab } from './store/meetingStore';
import { Navbar } from './components/layouts/Navbar';
import { Dashboard } from './pages/Dashboard';
import { MeetingHistory } from './pages/MeetingHistory';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function MainAppContent() {
  const activeTab = useMeetingStore(selectActiveTab);

  // Dynamically inject theme colors from theme.ts into CSS Variables
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1">
        {activeTab === 'dashboard' ? <Dashboard /> : <MeetingHistory />}
      </main>
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-xs text-gray-400">
        <div className="max-w-7xl mx-auto px-4">
          <p>© {new Date().getFullYear()} MeetCost. Built with React 19, Zustand, and MongoDB.</p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MainAppContent />
    </QueryClientProvider>
  );
}
