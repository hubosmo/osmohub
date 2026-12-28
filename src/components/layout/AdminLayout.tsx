import { PageTransition } from "./PageTransition";
import { AdminSidebar } from "./AdminSidebar";
import { AdminMenuMovil } from "./AdminMenuMovil";
import { ThemeToggle } from "./ThemeToggle";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-bg-base">
      <AdminSidebar />

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center justify-end border-b border-border bg-bg-surface px-3 md:h-16 md:px-6">
          {/* No celular: botão de menu e nome; o tema fica dentro da gaveta */}
          <AdminMenuMovil />
          <div className="hidden md:block"><ThemeToggle /></div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6"><PageTransition>{children}</PageTransition></main>
      </div>
    </div>
  );
}
