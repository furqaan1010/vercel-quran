import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BookOpen, ChevronLeft, ChevronRight, ExternalLink, Loader2, Search, Star } from 'lucide-react';
import './styles.css';

type Verse = {
  id?: number;
  verse_key: string;
  text_uthmani?: string;
  text_uthmani_simple?: string;
  text?: string;
};

type ApiResponse = {
  verses?: Verse[];
};

const TOTAL_PAGES = 604;
const API_BASE = 'https://api.quran.com/api/v4';

function clampPage(value: number) {
  if (Number.isNaN(value)) return 1;
  return Math.min(TOTAL_PAGES, Math.max(1, Math.round(value)));
}

function getInitialPage() {
  const params = new URLSearchParams(window.location.search);
  const pageFromUrl = Number(params.get('page'));
  const saved = Number(localStorage.getItem('quran-page-opener:lastPage'));
  return clampPage(pageFromUrl || saved || 1);
}

async function fetchPage(pageNumber: number): Promise<Verse[]> {
  const urls = [
    `${API_BASE}/quran/verses/uthmani?page_number=${pageNumber}`,
    `${API_BASE}/verses/by_page/${pageNumber}?fields=text_uthmani,text_uthmani_simple&per_page=all`,
  ];

  let lastError: unknown;
  for (const url of urls) {
    try {
      const response = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`API returned ${response.status}`);
      const data = (await response.json()) as ApiResponse;
      if (Array.isArray(data.verses) && data.verses.length > 0) return data.verses;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Unable to load this Quran page.');
}

function App() {
  const [page, setPage] = useState(getInitialPage);
  const [input, setInput] = useState(String(page));
  const [verses, setVerses] = useState<Verse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [favoritePages, setFavoritePages] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('quran-page-opener:favorites') || '[]');
    } catch {
      return [];
    }
  });

  const isFavorite = favoritePages.includes(page);
  const quranComUrl = useMemo(() => `https://quran.com/page/${page}`, [page]);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('page', String(page));
    window.history.replaceState({}, '', url);
    localStorage.setItem('quran-page-opener:lastPage', String(page));
    setInput(String(page));
  }, [page]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError('');
    fetchPage(page)
      .then((nextVerses) => {
        if (!cancelled) setVerses(nextVerses);
      })
      .catch(() => {
        if (!cancelled) {
          setVerses([]);
          setError('The Quran text could not load from the public API. You can still open this exact page on Quran.com.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  function openPage(event?: React.FormEvent) {
    event?.preventDefault();
    setPage(clampPage(Number(input)));
  }

  function toggleFavorite() {
    setFavoritePages((current) => {
      const next = current.includes(page)
        ? current.filter((item) => item !== page)
        : [...current, page].sort((a, b) => a - b);
      localStorage.setItem('quran-page-opener:favorites', JSON.stringify(next));
      return next;
    });
  }

  return (
    <main className="app-shell">
      <section className="hero-card">
        <div className="brand-row">
          <div className="brand-icon"><BookOpen size={28} /></div>
          <div>
            <p className="eyebrow">Al-Furqan</p>
            <h1>Quran Page Opener</h1>
          </div>
        </div>
        <p className="intro">Type any Madani Mushaf page number from 1 to 604 and open the Quran page instantly.</p>

        <form className="search-row" onSubmit={openPage}>
          <label htmlFor="pageNumber">Page number</label>
          <div className="input-wrap">
            <Search size={20} />
            <input
              id="pageNumber"
              type="number"
              min="1"
              max="604"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Example: 255"
            />
            <button type="submit">Open</button>
          </div>
        </form>

        <div className="quick-actions">
          <button disabled={page <= 1} onClick={() => setPage((current) => clampPage(current - 1))}>
            <ChevronLeft size={18} /> Previous
          </button>
          <button onClick={toggleFavorite} className={isFavorite ? 'active' : ''}>
            <Star size={18} /> {isFavorite ? 'Saved' : 'Save page'}
          </button>
          <button disabled={page >= TOTAL_PAGES} onClick={() => setPage((current) => clampPage(current + 1))}>
            Next <ChevronRight size={18} />
          </button>
        </div>
      </section>

      <section className="reader-card">
        <div className="reader-header">
          <div>
            <p className="eyebrow">Now reading</p>
            <h2>Page {page}</h2>
          </div>
          <a href={quranComUrl} target="_blank" rel="noreferrer">
            Open on Quran.com <ExternalLink size={16} />
          </a>
        </div>

        {isLoading && (
          <div className="status"><Loader2 className="spin" size={24} /> Loading Quran page...</div>
        )}

        {error && <div className="error-box">{error}</div>}

        {!isLoading && verses.length > 0 && (
          <div className="mushaf-page" dir="rtl" lang="ar">
            {verses.map((verse) => (
              <p key={verse.verse_key} className="ayah">
                <span>{verse.text_uthmani || verse.text_uthmani_simple || verse.text}</span>
                <span className="ayah-number">﴿{verse.verse_key}﴾</span>
              </p>
            ))}
          </div>
        )}
      </section>

      {favoritePages.length > 0 && (
        <section className="favorites-card">
          <h3>Saved pages</h3>
          <div className="favorite-list">
            {favoritePages.map((savedPage) => (
              <button key={savedPage} onClick={() => setPage(savedPage)}>Page {savedPage}</button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
