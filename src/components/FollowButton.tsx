'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function FollowButton({ currentUserId, targetUserId }: { currentUserId: string, targetUserId: string }) {
  const supabase = createClient()
  const [following, setFollowing] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    checkFollowing()
  }, [])

  const checkFollowing = async () => {
    const { data } = await supabase
      .from('follows')
      .select('*')
      .eq('follower_id', currentUserId)
      .eq('following_id', targetUserId)
      .single()
    setFollowing(!!data)
  }

  const toggleFollow = async () => {
    setLoading(true)
    if (following) {
      await supabase.from('follows').delete().match({
        follower_id: currentUserId,
        following_id: targetUserId
      })
      setFollowing(false)
    } else {
      await supabase.from('follows').insert({
        follower_id: currentUserId,
        following_id: targetUserId
      })
      setFollowing(true)
    }
    setLoading(false)
  }

  // Don't show follow button on your own pins
  if (currentUserId === targetUserId) return null

  return (
    <button
      onClick={toggleFollow}
      disabled={loading}
      className={`px-4 py-1.5 rounded-full text-sm font-semibold transition disabled:opacity-50 ${
        following
          ? 'bg-zinc-700 text-white hover:bg-zinc-600'
          : 'bg-white text-black hover:bg-gray-200'
      }`}
    >
      {loading ? '...' : following ? 'Following' : 'Follow'}
    </button>
  )
}