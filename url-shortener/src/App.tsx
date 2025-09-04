// src/App.tsx
import React, { useState, useEffect } from 'react';
import UrlShortenerForm from './components/UrlShortenerForm';
import RedirectingPage from './components/RedirectingPage';
import { Link } from './types/index.d';

const STORAGE_KEY = 'url-shortener-links-guest-user-12345';

const App: React.FC = () => {
  const [pageView, setPageView] = useState<'create' | 'redirect'>('create');
  const [shortlinks, setShortlinks] = useState<Link[]>([]);
  const [redirectCode, setRedirectCode] = useState<string>('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      setRedirectCode(code);
      setPageView('redirect');
    }
    try {
      const storedLinks: Link[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      setShortlinks(storedLinks);
    } catch (e) {
      console.error('Failed to parse localStorage data:', e);
    }
  }, []);

  return (
    <div className="font-sans antialiased bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 min-h-screen">
      {pageView === 'create' ? (
        <UrlShortenerForm shortlinks={shortlinks} setShortlinks={setShortlinks} />
      ) : (
        <RedirectingPage redirectCode={redirectCode} shortlinks={shortlinks} setShortlinks={setShortlinks} />
      )}
    </div>
  );
};

export default App;