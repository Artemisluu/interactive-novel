import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getNovels, type Novel } from '../lib/storyApi';
import { errorStateCard, glassPanel, kickerText, pageShell, stateCard } from '../lib/ui';

const COVER_PLACEHOLDER = 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80';

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export function HomePage() {
  const [novels, setNovels] = useState<Novel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadNovels() {
      try {
        setLoading(true);
        const novelList = await getNovels();

        if (!novelList.length) {
          setError('还没有可展示的小说，请先在 Supabase 中插入数据。');
          return;
        }

        setNovels(novelList);
      } catch (requestError) {
        setError(getErrorMessage(requestError, '读取小说失败，请检查 Supabase 配置。'));
      } finally {
        setLoading(false);
      }
    }

    void loadNovels();
  }, []);

  const cardClass = `${glassPanel} group relative grid gap-5 rounded-[18px] p-4 no-underline transition duration-300 hover:-translate-y-1.5 hover:border-[rgba(248,233,182,0.48)] hover:shadow-[0_24px_56px_rgba(0,0,0,0.56)] md:grid-cols-[minmax(180px,260px)_1fr]`;

  return (
    <main className={pageShell}>
      <section className={`${glassPanel} relative overflow-hidden rounded-[22px] px-5 py-10 sm:px-8 sm:py-12`}>
        <div className="pointer-events-none absolute inset-x-[-5%] top-[-15%] h-[130%] bg-[radial-gradient(circle_at_22%_34%,rgba(212,175,55,0.2),transparent_30%),radial-gradient(circle_at_75%_26%,rgba(248,233,182,0.11),transparent_24%)]" />
        <div className="relative">
          <p className={kickerText}>Interactive Novel Universe</p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.5rem)] leading-[1.12] tracking-[0.03em] text-[#2f2a21] dark:text-white">
            雾港回响 EchoHarbor
          </h1>
          <p className="max-w-[680px] text-[clamp(1.05rem,2.25vw,1.2rem)] leading-[1.75] text-[#3f372b] dark:text-[#e2e2e5]">
            每一次翻页，都是你亲手触发的平行命运。
          </p>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex flex-col items-start justify-between gap-3 md:flex-row md:items-end">
          <h2 className="font-display text-[1.7rem] tracking-[0.03em] text-[#2f2a21] dark:text-white">小说展区</h2>
          <p className="text-[#7c715b] dark:text-[#9a9aa2]">点击卡片进入详情页</p>
        </div>

        {loading && <div className={stateCard}>正在连接 Supabase，加载故事中...</div>}

        {!loading && error && <div className={errorStateCard}>{error}</div>}

        {!loading && !error && novels.map((novel) => (
          <Link key={novel.id} className={cardClass} to={`/novels/${novel.id}`}>
            <div className="max-md:max-h-[300px] overflow-hidden rounded-xl border border-[rgba(108,84,41,0.25)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.4)] dark:border-[rgba(248,233,182,0.28)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
              <img
                className="h-full w-full scale-[1.01] object-cover transition duration-500 group-hover:scale-105 group-hover:-translate-y-1 group-hover:brightness-110"
                src={novel.cover_url || COVER_PLACEHOLDER}
                alt={`${novel.title} 封面`}
              />
            </div>
            <div className="flex flex-col gap-2 text-[#3f372b] dark:text-[#e2e2e5]">
              <p className="text-[0.86rem] tracking-[0.1em] text-[#f8e9b6]">互动小说</p>
              <h3 className="font-display text-[2rem] leading-[1.14] tracking-[0.03em] text-[#2f2a21] dark:text-white">{novel.title}</h3>
              <p className="leading-[1.9] text-[#3f372b] dark:text-[#e2e2e5]">作者: {novel.author}</p>
              <p className="leading-[1.9] text-[#3f372b] dark:text-[#e2e2e5]">{novel.description}</p>
              <span className="mt-auto inline-flex w-fit items-center border-b border-[rgba(212,175,55,0.65)] text-[#d4af37]">
                进入详情
              </span>
            </div>
          </Link>
        ))}
      </section>
    </main>
  );
}
