import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getNovelById, getScenesByNovelId, type Novel, type Scene } from '../lib/storyApi';

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export function ReaderPage() {
  const { novelId } = useParams();
  const [novel, setNovel] = useState<Novel | null>(null);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadReaderData() {
      try {
        setLoading(true);
        const [novelData, sceneList] = await Promise.all([
          getNovelById(novelId),
          getScenesByNovelId(novelId),
        ]);

        setNovel(novelData);
        setScenes(sceneList);
      } catch (requestError) {
        setError(getErrorMessage(requestError, '读取阅读内容失败。'));
      } finally {
        setLoading(false);
      }
    }

    void loadReaderData();
  }, [novelId]);

  const isEndScreen = useMemo(
    () => scenes.length > 0 && sceneIndex >= scenes.length,
    [sceneIndex, scenes.length],
  );

  const scene = scenes[sceneIndex];

  function goPrev() {
    setSceneIndex((prev) => Math.max(0, prev - 1));
  }

  function goNext() {
    setSceneIndex((prev) => prev + 1);
  }

  if (loading) {
    return (
      <main className="page page-reader">
        <div className="state-card">正在打开阅读器...</div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page page-reader">
        <div className="state-card error">{error}</div>
        <Link to="/" className="link-btn">
          返回首页
        </Link>
      </main>
    );
  }

  if (!scenes.length) {
    return (
      <main className="page page-reader">
        <div className="state-card">该小说还没有场景内容，请先在 Supabase 的 scenes 表中插入数据。</div>
        <Link to={`/novels/${novelId}`} className="link-btn">
          返回详情
        </Link>
      </main>
    );
  }

  return (
    <main className="page page-reader">
      <header className="reader-head">
        <div>
          <p className="kicker">正在阅读</p>
          <h1>{novel?.title}</h1>
        </div>
        <Link to={`/novels/${novelId}`} className="link-btn">
          回到详情
        </Link>
      </header>

      {!isEndScreen && scene && (
        <article className="reader-card" key={scene.id}>
          <p className="scene-step">
            第 {scene.order_num} 页 / 共 {scenes.length} 页
          </p>
          <h2>{scene.title}</h2>
          <p>{scene.content}</p>
        </article>
      )}

      {isEndScreen && (
        <section className="end-screen">
          <h2>故事已结束</h2>
          <p>港口的雾散去后，你也成为了故事的一部分。</p>
          <button
            type="button"
            className="primary-btn"
            onClick={() => setSceneIndex(0)}
          >
            从头再读
          </button>
        </section>
      )}

      <footer className="reader-actions">
        <button
          type="button"
          className="ghost-btn"
          onClick={goPrev}
          disabled={sceneIndex === 0}
        >
          上一页
        </button>

        <button
          type="button"
          className="primary-btn"
          onClick={goNext}
          disabled={isEndScreen}
        >
          下一页
        </button>
      </footer>
    </main>
  );
}
