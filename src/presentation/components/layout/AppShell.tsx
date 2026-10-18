import { type ReactNode, Suspense, useState, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar.tsx';
import { Topbar } from './Topbar.tsx';
import { Loading } from '../ui/Spinner.tsx';
import { OnboardingTourProvider } from '../onboarding/OnboardingTourProvider.tsx';
import { UserImportProgressStack } from '../admin/UserImportProgressStack.tsx';

interface AppShellProps {
  children?: ReactNode;
}

/**
 * AppShell - Main layout container
 *
 * Used as a Layout Route in React Router so that the Sidebar and Topbar
 * are mounted ONCE and persist across all page navigations.
 * Pages render inside <Outlet /> (or via {children} for backward compat).
 *
 * This fixes:
 * - Sidebar state (isPinned, isHovered, dropdowns) resetting on navigate
 * - Sidebar re-mounting and losing its expanded/collapsed mode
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
    <div className="fixed inset-0 flex bg-[var(--surface-page)] overflow-hidden">
      {/* Desktop Sidebar - always visible on lg+. Width is managed internally by Sidebar */}
      <Sidebar className="hidden lg:flex shrink-0" />
      
      {/* Mobile Sidebar Drawer - overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-[var(--surface-overlay)] z-[60] lg:hidden backdrop-blur-sm"
          onClick={closeSidebar}
        />
      )}
      <Sidebar 
        forceOpen
        onItemClick={closeSidebar}
        className={`
          fixed inset-y-0 left-0 z-[70] w-[280px] 
          transform transition-transform duration-300 ease-out
          lg:hidden
          ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full pointer-events-none'}
        `}
      />
      
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden relative">
        <Topbar onToggleSidebar={toggleSidebar} />
        <div data-app-scroll className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          <Suspense fallback={<AppShellFallback />}>
            {/* Outlet renders the matched child route. children is for backward compat. */}
            {children ?? <Outlet />}
          </Suspense>
        </div>
        <OnboardingTourProvider />
      </main>

      <UserImportProgressStack />
    </div>
  );
}

function AppShellFallback() {
  return <Loading message="Cargando..." />;
}
