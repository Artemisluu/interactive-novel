import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getNovelById, type Novel } from '../lib/storyApi';
import {
  errorStateCard,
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

export function NovelDetailPage() {
  const { novelId } = useParams();
  const [novel, setNovel] = useState<Novel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadNovel() {
      try {
        setLoading(true);
        const novelData = await getNovelById(novelId);
        setNovel(novelData);
      } catch (requestError) {
        setError(getErrorMessage(requestError, '读取详情失败，请稍后再试。'));
      } finally {
        setLoading(false);
      }
    }

    void loadNovel();
  }, [novelId]);

  return (
    <main className={pageShell}>
      <div className="flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-center">
        <Link to="/" className={linkButton}>
          返回首页
        </Link>
      </div>

      {loading && <div className={`${stateCard} mt-4`}>正在加载小说详情...</div>}
      {!loading && error && <div className={`${errorStateCard} mt-4`}>{error}</div>}

      {!loading && !error && novel && (
        <article className="mt-4 grid items-start gap-6 md:grid-cols-[minmax(220px,320px)_1fr]">
          <div className="min-h-[320px] overflow-hidden rounded-xl border border-[rgba(248,233,182,0.28)] shadow-[0_14px_34px_rgba(0,0,0,0.35)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
            <img
              className="h-full w-full scale-[1.01] object-cover transition duration-500 hover:scale-105 hover:-translate-y-1 hover:brightness-110"
              src={novel.cover_url}
              alt={`${novel.title} 封面`}
            />
          </div>

          <section className={`${subtleGlassPanel} rounded-2xl p-5`}>
            <p className={kickerText}>互动小说</p>
            <h1 className="mt-2 font-display text-[clamp(1.9rem,4.4vw,2.7rem)] tracking-[0.03em] text-white">
              {novel.title}
            </h1>
            <p className="mt-2 leading-[1.9] text-[#e2e2e5]">作者: {novel.author}</p>
            <p className="mt-1 leading-[1.9] text-[#e2e2e5]">{novel.description}</p>

            <Link to={`/reader/${novel.id}`} className={`${primaryButton} mt-5`}>
              开始阅读
            </Link>
          </section>
        </article>
      )}
    </main>
  );
}
