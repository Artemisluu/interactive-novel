import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getNovelById, getScenesByNovelId, type Novel, type Scene } from '../lib/storyApi';
import {
  errorStateCard,
  ghostButton,
  kickerText,
  linkButton,
  pageShell,
  primaryButton,
  subtleGlassPanel,
  stateCard,
} from '../lib/ui';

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
      <main className={pageShell}>
        <div className={stateCard}>正在打开阅读器...</div>
      </main>
    );
  }

  if (error) {
    return (
      <main className={`${pageShell} space-y-4`}>
        <div className={errorStateCard}>{error}</div>
        <Link to="/" className={linkButton}>
          返回首页
        </Link>
      </main>
    );
  }

  if (!scenes.length) {
    return (
      <main className={`${pageShell} space-y-4`}>
        <div className={stateCard}>该小说还没有场景内容，请先在 Supabase 的 scenes 表中插入数据。</div>
        <Link to={`/novels/${novelId}`} className={linkButton}>
          返回详情
        </Link>
      </main>
    );
  }

  return (
    <main className={pageShell}>
      <header className="mb-4 flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className={kickerText}>正在阅读</p>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.7rem)] tracking-[0.03em] text-white">
            {novel?.title}
          </h1>
        </div>
        <Link to={`/novels/${novelId}`} className={linkButton}>
          回到详情
        </Link>
      </header>

      {!isEndScreen && scene && (
        <article className={`${subtleGlassPanel} animate-in fade-in slide-in-from-bottom-2 rounded-2xl p-5`} key={scene.id}>
          <p className="text-sm text-[#9a9aa2]">
            第 {scene.order_num} 页 / 共 {scenes.length} 页
          </p>
          <h2 className="mt-2 font-display text-[clamp(1.55rem,3.2vw,2rem)] tracking-[0.03em] text-white">
            {scene.title}
          </h2>
          <p className="mt-2 whitespace-pre-wrap leading-[1.9] text-[#e2e2e5]">{scene.content}</p>
        </article>
      )}

      {isEndScreen && (
        <section className={`${subtleGlassPanel} rounded-2xl p-5`}>
          <h2 className="font-display text-[clamp(1.55rem,3.2vw,2rem)] tracking-[0.03em] text-white">故事已结束</h2>
          <p className="mt-2 whitespace-pre-wrap leading-[1.9] text-[#e2e2e5]">
            港口的雾散去后，你也成为了故事的一部分。
          </p>
          <button
            type="button"
            className={`${primaryButton} mt-5 w-full sm:w-auto`}
            onClick={() => setSceneIndex(0)}
          >
            从头再读
          </button>
        </section>
      )}

      <footer className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          className={`${ghostButton} w-full sm:w-auto`}
          onClick={goPrev}
          disabled={sceneIndex === 0}
        >
          上一页
        </button>

        <button
          type="button"
          className={`${primaryButton} w-full sm:w-auto`}
          onClick={goNext}
          disabled={isEndScreen}
        >
          下一页
        </button>
      </footer>
    </main>
  );
}
