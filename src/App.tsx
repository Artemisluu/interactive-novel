import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { NovelDetailPage } from './pages/NovelDetailPage';
import { ReaderPage } from './pages/ReaderPage';
import { ghostButton } from './lib/ui';

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') {
    return 'dark';
  }

  const storedTheme = window.localStorage.getItem('theme');
  if (storedTheme === 'light' || storedTheme === 'dark') {
    return storedTheme;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('theme', theme);
  }, [theme]);

  const themeButtonLabel = theme === 'dark' ? '切换到浅色模式' : '切换到暗色模式';

  return (
    <>
      <button
        type="button"
        aria-label={themeButtonLabel}
        title={themeButtonLabel}
        className={`${ghostButton} fixed right-4 top-4 z-50 px-3 py-2 text-xs sm:right-6 sm:top-6 sm:text-sm`}
        onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      >
        {theme === 'dark' ? '🌙 暗色' : '☀️ 浅色'}
      </button>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/novels/:novelId" element={<NovelDetailPage />} />
        <Route path="/reader/:novelId" element={<ReaderPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
