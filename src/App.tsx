import { Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { NovelDetailPage } from './pages/NovelDetailPage';
import { ReaderPage } from './pages/ReaderPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/novels/:novelId" element={<NovelDetailPage />} />
      <Route path="/reader/:novelId" element={<ReaderPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
