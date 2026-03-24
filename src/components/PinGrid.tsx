'use client'

import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function PinGrid({ pins, currentUserId }: { pins: any[], currentUserId: string }) {
  const supabase = createClient()
  const router = useRouter()
  const [likes, setLikes] = useState<{ [pinId: string]: { count: number, liked: boolean } }>({})

  useEffect(() => {
    if (pins.length === 0) return
    fetchLikes()
  }, [pins])

  const fetchLikes = async () => {
    const pinIds = pins.map(p => p.id)

    const { data: likesData } = await supabase
      .from('likes')
      .select('pin_id, user_id')
      .in('pin_id', pinIds)

    const likeMap: { [pinId: string]: { count: number, liked: boolean } } = {}
    pinIds.forEach(id => {
      const pinLikes = likesData?.filter(l => l.pin_id === id) || []
      likeMap[id] = {
        count: pinLikes.length,
        liked: pinLikes.some(l => l.user_id === currentUserId)
      }
    })
    setLikes(likeMap)
  }

  const toggleLike = async (pinId: string) => {
    const current = likes[pinId]
    if (!current) return

    if (current.liked) {
      await supabase.from('likes').delete().match({ pin_id: pinId, user_id: currentUserId })
      setLikes(prev => ({ ...prev, [pinId]: { count: prev[pinId].count - 1, liked: false } }))
    } else {
      await supabase.from('likes').insert({ pin_id: pinId, user_id: currentUserId })
      setLikes(prev => ({ ...prev, [pinId]: { count: prev[pinId].count + 1, liked: true } }))
    }
  }

  if (pins.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">No pins yet. Upload the first one!</p>
      </div>
    )
  }

  return (
    <div className="columns-2 md:columns-3 lg:columns-4 gap-4 max-w-7xl mx-auto">
      {pins.map((pin) => (
        <div key={pin.id} className="break-inside-avoid mb-4 group cursor-pointer" onClick={() => router.push(`/pin/${pin.id}`)}>
          <div className="relative rounded-2xl overflow-hidden bg-zinc-800">
            <img
              src={pin.image_url}
              alt={pin.title}
              className="w-full object-cover group-hover:scale-105 transition duration-300"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition duration-300 flex items-end justify-between p-3">
              <div>
                <p className="text-white font-semibold text-sm">{pin.title}</p>
                {pin.profiles?.username && (
                  <p className="text-gray-300 text-xs">@{pin.profiles.username}</p>
                )}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); toggleLike(pin.id) }}
                className="flex items-center gap-1 text-sm"
              >
                <span className={likes[pin.id]?.liked ? 'text-red-500' : 'text-white'}>
                  {likes[pin.id]?.liked ? '❤️' : '🤍'}
                </span>
                <span className="text-white">{likes[pin.id]?.count || 0}</span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}