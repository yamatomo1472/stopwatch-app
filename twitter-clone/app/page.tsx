'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

type Post = {
  id: string
  user_id: string
  content: string
  created_at: string
}

export default function HomePage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)
  const [loadingPosts, setLoadingPosts] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    fetchPosts()

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  async function fetchPosts() {
    setLoadingPosts(true)
    const { data } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)
    setPosts(data ?? [])
    setLoadingPosts(false)
  }

  async function handlePost(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim() || !user) return
    setPosting(true)

    const { error } = await supabase
      .from('posts')
      .insert({ user_id: user.id, content: content.trim() })

    if (!error) {
      setContent('')
      await fetchPosts()
    }
    setPosting(false)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.refresh()
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleString('ja-JP', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <>
      {user ? (
        <div className="card compose">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#657786' }}>{user.email}</span>
            <button onClick={handleLogout} className="btn btn-ghost" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>
              ログアウト
            </button>
          </div>
          <form onSubmit={handlePost}>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="いまどうしてる？"
              maxLength={280}
              required
            />
            <div className="compose-footer">
              <span className="char-count">{content.length} / 280</span>
              <button type="submit" className="btn" disabled={posting || content.trim().length === 0}>
                {posting ? '投稿中...' : 'つぶやく'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ marginBottom: '1rem', color: '#657786' }}>ログインしてつぶやきを投稿しよう</p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <Link href="/login" className="btn">ログイン</Link>
            <Link href="/signup" className="btn btn-ghost">新規登録</Link>
          </div>
        </div>
      )}

      <div className="card">
        {loadingPosts ? (
          <p style={{ color: '#657786', textAlign: 'center', padding: '1rem' }}>読み込み中...</p>
        ) : posts.length === 0 ? (
          <p style={{ color: '#657786', textAlign: 'center', padding: '1rem' }}>まだ投稿がありません。</p>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="post">
              <div className="post-meta">{formatDate(post.created_at)}</div>
              <div className="post-content">{post.content}</div>
            </div>
          ))
        )}
      </div>
    </>
  )
}
