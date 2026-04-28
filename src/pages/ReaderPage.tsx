import { useEffect, useMemo, useRef, useState } from 'react';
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

const COVER_PLACEHOLDER = 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80';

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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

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
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const progress = scenes.length
    ? Math.min(
      100,
      Math.round(((Math.min(sceneIndex, scenes.length - 1) + 1) / scenes.length) * 100),
    )
    : 0;

  function stopSpeaking() {
    if (!ttsSupported) {
      return;
    }

    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setIsSpeaking(false);
  }

  function speakCurrentScene() {
    if (!scene || !ttsSupported) {
      return;
    }

    stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(`${scene.title}。${scene.content}`);
    utterance.lang = 'zh-CN';
    utterance.rate = 1;
    utterance.onend = () => {
      setIsSpeaking(false);
      utteranceRef.current = null;
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      utteranceRef.current = null;
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  }

  useEffect(() => {
    if (!ttsSupported) {
      return;
    }

    return () => {
      window.speechSynthesis.cancel();
      utteranceRef.current = null;
    };
  }, [ttsSupported]);

  useEffect(() => {
    if (!ttsSupported) {
      return;
    }

    window.speechSynthesis.cancel();
    utteranceRef.current = null;
  }, [sceneIndex, ttsSupported]);

  function goPrev() {
    stopSpeaking();
    setSceneIndex((prev) => Math.max(0, prev - 1));
  }

  function goNext() {
    stopSpeaking();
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
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.7rem)] tracking-[0.03em] text-[#2f2a21] dark:text-white">
            {novel?.title}
          </h1>
        </div>
        <Link to={`/novels/${novelId}`} className={linkButton}>
          回到详情
        </Link>
      </header>

      <section className={`${subtleGlassPanel} mb-4 grid gap-4 rounded-2xl p-4 md:grid-cols-[220px_1fr]`}>
        <div className="overflow-hidden rounded-xl border border-[rgba(108,84,41,0.25)] dark:border-[rgba(248,233,182,0.28)]">
          <img
            className="h-full w-full object-cover"
            src={novel?.cover_url || COVER_PLACEHOLDER}
            alt={`${novel?.title ?? '故事'} 封面`}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm text-[#5f5237] dark:text-[#b8b3a8]">
            <span>阅读进度</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[rgba(108,84,41,0.18)] dark:bg-[rgba(255,255,255,0.14)]">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#d4af37,#f8e9b6)] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {ttsSupported && (
              <button
                type="button"
                className={`${ghostButton} w-full sm:w-auto`}
                onClick={() => {
                  if (isSpeaking) {
                    stopSpeaking();
                  } else {
                    speakCurrentScene();
                  }
                }}
              >
                {isSpeaking ? '停止朗读' : '朗读当前场景'}
              </button>
            )}
            {!ttsSupported && (
              <p className="text-sm text-[#7c715b] dark:text-[#b8b3a8]">当前浏览器不支持语音朗读</p>
            )}
          </div>
        </div>
      </section>

      {!isEndScreen && scene && (
        <article className={`${subtleGlassPanel} scene-flip-enter rounded-2xl p-5`} key={scene.id}>
          <p className="text-sm text-[#7c715b] dark:text-[#9a9aa2]">
            第 {scene.order_num} 页 / 共 {scenes.length} 页
          </p>
          <h2 className="mt-2 font-display text-[clamp(1.55rem,3.2vw,2rem)] tracking-[0.03em] text-[#2f2a21] dark:text-white">
            {scene.title}
          </h2>
          <p className="mt-2 whitespace-pre-wrap leading-[1.9] text-[#3f372b] dark:text-[#e2e2e5]">{scene.content}</p>
        </article>
      )}

      {isEndScreen && (
        <section className={`${subtleGlassPanel} rounded-2xl p-5`}>
          <h2 className="font-display text-[clamp(1.55rem,3.2vw,2rem)] tracking-[0.03em] text-[#2f2a21] dark:text-white">故事已结束</h2>
          <p className="mt-2 whitespace-pre-wrap leading-[1.9] text-[#3f372b] dark:text-[#e2e2e5]">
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
