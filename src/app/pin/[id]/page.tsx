'use client'

import FollowButton from '@/components/FollowButton'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'

export default function PinDetailPage() {
  const supabase = createClient()
  const { id } = useParams()
  const router = useRouter()

  const [pin, setPin] = useState<any>(null)
  const [comments, setComments] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      fetchPin()
      fetchComments()
    }
    init()
  }, [])

  const fetchPin = async () => {
    const { data } = await supabase
      .from('pins')
      .select('*, profiles(username, avatar_url)')
      .eq('id', id)
      .single()
    if (data) setPin(data)
  }

  const fetchComments = async () => {
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(username, avatar_url)')
      .eq('pin_id', id)
      .order('created_at', { ascending: true })
    if (data) setComments(data)
  }

  const addComment = async () => {
    if (!newComment.trim()) return
    setLoading(true)

    await supabase.from('comments').insert({
      pin_id: id,
      user_id: user.id,
      content: newComment
    })

    setNewComment('')
    setLoading(false)
    fetchComments()
  }

  const deleteComment = async (commentId: string, commentUserId: string) => {
    if (commentUserId !== user?.id) return
    await supabase.from('comments').delete().eq('id', commentId)
    fetchComments()
  }

  if (!pin) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center"><p className="text-gray-400">Loading...</p></div>

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Back button */}
        <button
          onClick={() => router.push('/dashboard')}
          className="text-gray-400 hover:text-white mb-6 flex items-center gap-2 transition"
        >
          ← Back
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Image */}
          <div className="rounded-2xl overflow-hidden bg-zinc-800">
            <img src={pin.image_url} alt={pin.title} className="w-full object-cover" />
          </div>

          {/* Details + Comments */}
          <div className="flex flex-col gap-4">
            <div>
              <h1 className="text-2xl font-bold">{pin.title}</h1>
              {pin.description && <p className="text-gray-400 mt-1">{pin.description}</p>}
              <p className="text-gray-500 text-sm mt-2">@{pin.profiles?.username}</p>
            </div>

            {/* Comments */}
            <div className="flex-1">
              <h2 className="font-semibold mb-3">Comments ({comments.length})</h2>
              <div className="flex flex-col gap-3 max-h-64 overflow-y-auto pr-1">
                {comments.length === 0 && (
                  <div className="flex items-center gap-3 mt-2">
                    <p className="text-gray-500 text-sm">@{pin.profiles?.username}</p>
                    {user && pin.user_id && (
                        <FollowButton currentUserId={user.id} targetUserId={pin.user_id} />
                    )}
</div>
                )}
                {comments.map((comment) => (
                  <div key={comment.id} className="bg-zinc-900 rounded-xl p-3 flex justify-between items-start">
                    <div>
                      <p className="text-sm font-semibold text-white">@{comment.profiles?.username}</p>
                      <p className="text-gray-300 text-sm mt-1">{comment.content}</p>
                    </div>
                    {comment.user_id === user?.id && (
                      <button
                        onClick={() => deleteComment(comment.id, comment.user_id)}
                        className="text-gray-500 hover:text-red-400 text-xs transition ml-2"
                      >
                        delete
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Add comment */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addComment()}
                className="flex-1 bg-zinc-900 text-white px-4 py-2 rounded-lg outline-none border border-zinc-700 focus:border-white transition text-sm"
              />
              <button
                onClick={addComment}
                disabled={loading}
                className="bg-white text-black px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-200 transition disabled:opacity-50"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}