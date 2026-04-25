import { type ReactNode, Suspense } from 'react';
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
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-[var(--surface-page)] overflow-hidden">
      {/* Sidebar - Desktop: fixed, Mobile: handled via state/drawer (Phase 3) */}
      <Sidebar className="hidden lg:flex w-[260px] shrink-0 border-r border-[var(--border-subtle)]" />
      
      <main className="flex flex-1 flex-col overflow-hidden relative">
        <Topbar />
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
