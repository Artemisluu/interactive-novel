import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getNovelById } from '../lib/storyApi'

export function NovelDetailPage() {
  const { novelId } = useParams()
  const [novel, setNovel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadNovel() {
      try {
        setLoading(true)
        const novelData = await getNovelById(novelId)
        setNovel(novelData)
      } catch (requestError) {
        setError(requestError.message || '读取详情失败，请稍后再试。')
      } finally {
        setLoading(false)
      }
    }

    loadNovel()
  }, [novelId])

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
            <p className="genre">{novel.genre}</p>
            <h1>{novel.title}</h1>
            <p className="slogan">{novel.slogan}</p>
            <p className="author">作者: {novel.author}</p>
            <p className="full-intro">{novel.full_intro}</p>

            <Link to={`/reader/${novel.id}`} className="primary-btn">
              开始阅读
            </Link>
          </section>
        </article>
      )}
    </main>
  )
}
