import * as React from 'react';
import { Moon, Sun, Menu, X } from 'lucide-react';
import { cn } from '@codefondh/react';

interface NavbarProps {
  pathname: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (to: string) => void;
}

const NAV_LINKS = [
  { href: '/components', label: 'Components' },
  { href: '/components/button', label: 'Studio' },
  { href: '/docs', label: 'Docs' },
  { href: '/mcp', label: 'MCP' },
];

export const CodeFondhMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" className={cn('h-5 w-5', className)} aria-hidden="true">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" strokeWidth="1.9" />
    <path
      d="M8.2 9.2L11.8 6.8L15.8 9.2V14.8L11.8 17.2L8.2 14.8V9.2Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="11.9" cy="12" r="1.6" fill="var(--cf-accent)" />
  </svg>
);

export const Navbar: React.FC<NavbarProps> = ({ pathname, theme, onToggleTheme, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const isActive = (href: string) => {
    if (href === '/components') return pathname === '/components';
    if (href === '/components/button') return pathname.startsWith('/components/');
    return pathname === href;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--cf-border)] bg-[var(--cf-bg)]/82 backdrop-blur-xl">
      <div className="mx-auto flex h-15 max-w-[1360px] items-center justify-between px-4 sm:px-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
            setMobileOpen(false);
          }}
          className="inline-flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-[var(--cf-fg)]"
        >
          <CodeFondhMark className="text-[var(--cf-fg)]" />
          <span>CodeFondh</span>
          <span className="hidden rounded-full border border-[var(--cf-border)] bg-[var(--cf-surface)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--cf-muted-fg)] sm:inline-block">
            v0.1
          </span>
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(link.href);
              }}
              className={cn(
                'rounded-lg px-3 py-1.5 text-[13.5px] font-medium transition-colors',
                isActive(link.href)
                  ? 'bg-[var(--cf-surface-muted)] text-[var(--cf-fg)]'
                  : 'text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)] hover:bg-[var(--cf-surface-muted)]/60',
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="https://github.com/rahul-gound/codefondh"
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[var(--cf-muted-fg)] transition-colors hover:bg-[var(--cf-surface-muted)] hover:text-[var(--cf-fg)] sm:inline-flex"
          >
            GitHub
          </a>
          <button
            type="button"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            onClick={onToggleTheme}
            className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-fg)] transition-colors hover:bg-[var(--cf-surface-muted)] cursor-pointer"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-fg)] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--cf-border)] bg-[var(--cf-bg)] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.href);
                  setMobileOpen(false);
                }}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm font-medium',
                  isActive(link.href)
                    ? 'bg-[var(--cf-surface-muted)] text-[var(--cf-fg)]'
                    : 'text-[var(--cf-muted-fg)]',
                )}
              >
                {link.label}
              </a>
            ))}
            <a
              href="https://github.com/rahul-gound/codefondh"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--cf-muted-fg)]"
            >
              GitHub
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
