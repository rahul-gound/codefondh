import * as React from 'react';
import { usePathname } from './lib/router';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { StudioPage } from './pages/StudioPage';
import { PreviewPage } from './pages/PreviewPage';
import { DocsPage } from './pages/DocsPage';
import { McpPage } from './pages/McpPage';

export const App: React.FC = () => {
  const { pathname, search, navigate } = usePathname();
  const [theme, setTheme] = React.useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem('codefondh.theme');
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  });

  React.useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('codefondh.theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  let content: React.ReactNode;
  if (pathname === '/' || pathname === '') {
    content = <HomePage onNavigate={navigate} />;
  } else if (pathname === '/components') {
    content = <StudioPage initialComponentId="button" globalTheme={theme} onNavigate={navigate} />;
  } else if (pathname.startsWith('/components/')) {
    const compId = pathname.replace('/components/', '').split('/')[0];
    content = <StudioPage initialComponentId={compId} globalTheme={theme} onNavigate={navigate} />;
  } else if (pathname === '/preview') {
    content = <PreviewPage search={search} onNavigate={navigate} />;
  } else if (pathname === '/docs') {
    content = <DocsPage onNavigate={navigate} />;
  } else if (pathname === '/mcp') {
    content = <McpPage onNavigate={navigate} />;
  } else {
    content = <HomePage onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen bg-[var(--cf-bg)] text-[var(--cf-fg)] transition-colors duration-200">
      <Navbar pathname={pathname} theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />
      {content}
    </div>
  );
};
