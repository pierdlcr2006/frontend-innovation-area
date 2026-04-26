import { type ReactNode, Suspense, useState, useCallback } from 'react';
import { Sidebar } from './Sidebar.tsx';
import { Topbar } from './Topbar.tsx';
import { Skeleton } from '../ui/Skeleton.tsx';

interface AppShellProps {
  children: ReactNode;
}

/**
 * AppShell - Main layout container
 * Applied React Best Practices:
 * - type-only imports for ReactNode
 * - Suspense boundary for children to eliminate waterfalls (Rule 45)
 * - Semantic HTML5 tags (main)
 * - Mobile drawer sidebar with backdrop overlay
 */
export function AppShell({ children }: AppShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  return (
    <div className="flex min-h-screen bg-[var(--surface-page)] overflow-hidden">
      {/* Desktop Sidebar - always visible on lg+ */}
      <Sidebar className="hidden lg:flex w-[260px] shrink-0 border-r border-[var(--border-subtle)]" />
      
      {/* Mobile Sidebar Drawer - overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-[60] lg:hidden backdrop-blur-sm"
          onClick={closeSidebar}
        />
      )}
      <Sidebar 
        className={`
          fixed inset-y-0 left-0 z-[70] w-[280px] 
          transform transition-transform duration-300 ease-out
          lg:hidden
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          shadow-2xl
        `}
      />
      
      <main className="flex flex-1 flex-col overflow-hidden relative">
        <Topbar onToggleSidebar={toggleSidebar} />
        <div className="flex-1 overflow-y-auto overflow-x-hidden relative">
          <Suspense fallback={<AppShellFallback />}>
            {children}
          </Suspense>
        </div>
      </main>
    </div>
  );
}

function AppShellFallback() {
  return (
    <div className="p-8 space-y-6">
      <Skeleton className="h-12 w-1/3" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
