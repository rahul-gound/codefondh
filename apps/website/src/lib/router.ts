import * as React from 'react';

export function usePathname() {
  const [pathname, setPathname] = React.useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );
  const [search, setSearch] = React.useState(() =>
    typeof window !== 'undefined' ? window.location.search : '',
  );

  React.useEffect(() => {
    const onPop = () => {
      setPathname(window.location.pathname);
      setSearch(window.location.search);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = React.useCallback((to: string) => {
    if (typeof window === 'undefined') return;
    window.history.pushState({}, '', to);
    setPathname(window.location.pathname);
    setSearch(window.location.search);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return { pathname, search, navigate };
}
