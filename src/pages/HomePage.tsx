import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getNovels, type Novel } from '../lib/storyApi';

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

  return (
    <main className="page page-home">
      <section className="hero-shell">
        <p className="kicker">Interactive Novel Universe</p>
        <h1>雾港回响 EchoHarbor</h1>
        <p className="slogan">每一次翻页，都是你亲手触发的平行命运。</p>
      </section>

      <section className="novel-area">
        <div className="section-head">
          <h2>小说展区</h2>
          <p>点击卡片进入详情页</p>
        </div>

        {loading && <div className="state-card">正在连接 Supabase，加载故事中...</div>}

        {!loading && error && <div className="state-card error">{error}</div>}

        {!loading && !error && novels.map((novel) => (
          <Link key={novel.id} className="novel-card" to={`/novels/${novel.id}`}>
            <div className="cover-wrap">
              <img src={novel.cover_url} alt={`${novel.title} 封面`} />
            </div>
            <div className="meta-wrap">
              <p className="genre">互动小说</p>
              <h3>{novel.title}</h3>
              <p className="author">作者: {novel.author}</p>
              <p className="intro">{novel.description}</p>
              <span className="cta">进入详情</span>
            </div>
          </Link>
        ))}
      </section>
    </main>
  );
}
