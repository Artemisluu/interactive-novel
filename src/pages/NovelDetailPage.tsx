import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getNovelById, type Novel } from '../lib/storyApi';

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
    <main className="page page-detail">
      <div className="detail-topbar">
        <Link to="/" className="link-btn">
          返回首页
        </Link>
      </div>

      {loading && <div className="state-card">正在加载小说详情...</div>}
      {!loading && error && <div className="state-card error">{error}</div>}

      {!loading && !error && novel && (
        <article className="detail-layout">
          <div className="detail-cover">
            <img src={novel.cover_url} alt={`${novel.title} 封面`} />
          </div>

          <section className="detail-body">
            <p className="genre">互动小说</p>
            <h1>{novel.title}</h1>
            <p className="author">作者: {novel.author}</p>
            <p className="full-intro">{novel.description}</p>

            <Link to={`/reader/${novel.id}`} className="primary-btn">
              开始阅读
            </Link>
          </section>
        </article>
      )}
    </main>
  );
}
