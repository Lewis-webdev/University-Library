import { Menu } from 'lucide-react';
import type { User } from 'firebase/auth';

interface HeaderProps {
  user: User | null;
  onToggleSidebar: () => void;
  onNavigateCatalog: () => void;
  onAuthAction: () => void;
  authBusy: boolean;
}

export function Header({
  user,
  onToggleSidebar,
  onNavigateCatalog,
  onAuthAction,
  authBusy,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200 h-16 flex items-center justify-between px-3 sm:px-6 gap-2 sm:gap-4">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          className="lg:hidden min-w-10 min-h-10 inline-flex items-center justify-center -ml-1 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-md cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateCatalog();
          }}
          className="font-display text-base sm:text-xl font-semibold tracking-tight text-[#9B7E32] truncate"
        >
          University Of Eldoret
        </a>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onAuthAction}
          disabled={authBusy}
          className="px-3 sm:px-4 py-2 min-h-9 text-xs font-semibold text-white bg-[#0B6EFD] rounded-md hover:bg-[#0958CC] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {authBusy ? (
            'Connecting…'
          ) : user ? (
            <>
              <span className="hidden sm:inline">
                Hi, {user.displayName?.split(' ')[0] || 'Student'} ·{' '}
              </span>
              Sign Out
            </>
          ) : (
            'Sign In'
          )}
        </button>
      </div>
    </header>
  );
}
