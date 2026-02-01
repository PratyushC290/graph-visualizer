import type { ReactNode } from 'react';

interface DashboardLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
}

export function DashboardLayout({ children, sidebar }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen w-full bg-neutral-950 text-neutral-100 overflow-hidden font-sans">
      <aside className="w-80 flex-shrink-0 border-r border-neutral-800 bg-neutral-900/50 backdrop-blur-xl p-4 flex flex-col gap-6 z-10 shadow-xl">
        {sidebar}
      </aside>
      <main className="flex-1 relative overflow-hidden bg-neutral-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-neutral-950 to-neutral-950 pointer-events-none" />
        {children}
      </main>
    </div>
  );
}
