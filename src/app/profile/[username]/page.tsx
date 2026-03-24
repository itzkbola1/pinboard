'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import PinGrid from '@/components/PinGrid'
import FollowButton from '@/components/FollowButton'

export default function ProfilePage() {
  const supabase = createClient()
  const { username } = useParams()
  const router = useRouter()

  const [profile, setProfile] = useState<any>(null)
  const [pins, setPins] = useState<any[]>([])
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [followerCount, setFollowerCount] = useState(0)
  const [followingCount, setFollowingCount] = useState(0)

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUser(user)
      fetchProfile()
    }
    init()
  }, [username])

  const fetchProfile = async () => {
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', username)
      .single()

    if (!profileData) return
    setProfile(profileData)

    // Fetch pins
    const { data: pinsData } = await supabase
      .from('pins')
      .select('*, profiles(username, avatar_url)')
      .eq('user_id', profileData.id)
      .order('created_at', { ascending: false })
    if (pinsData) setPins(pinsData)

    // Fetch follower count
    const { count: followers } = await supabase
      .from('follows')
      .select('*', { count: 'exact', head: true })
      .eq('following_id', profileData.id)
    setFollowerCount(followers || 0)

    // Fetch following count
    const { count: following } = await supabase
      .from('follows')
      .select('*', { count: 'exact', head: true })
      .eq('follower_id', profileData.id)
    setFollowingCount(following || 0)
  }

  if (!profile) return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
      <p className="text-gray-400">Loading...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <h1
          onClick={() => router.push('/dashboard')}
          className="text-xl font-bold cursor-pointer"
        >
          📌 Pinboard
        </h1>
      </nav>

      {/* Profile header */}
      <div className="max-w-4xl mx-auto px-4 py-10 flex flex-col items-center text-center">
        {/* Avatar */}
        <div className="w-24 h-24 rounded-full bg-zinc-700 flex items-center justify-center text-3xl mb-4 overflow-hidden">
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover" />
          ) : (
            <span>{profile.username?.[0]?.toUpperCase()}</span>
          )}
        </div>

        <h2 className="text-2xl font-bold">@{profile.username}</h2>
        {profile.full_name && <p className="text-gray-400 mt-1">{profile.full_name}</p>}
        {profile.bio && <p className="text-gray-400 mt-2 max-w-md">{profile.bio}</p>}

        {/* Stats */}
        <div className="flex gap-8 mt-4">
          <div className="text-center">
            <p className="font-bold text-lg">{pins.length}</p>
            <p className="text-gray-500 text-sm">Pins</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-lg">{followerCount}</p>
            <p className="text-gray-500 text-sm">Followers</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-lg">{followingCount}</p>
            <p className="text-gray-500 text-sm">Following</p>
          </div>
        </div>

        {/* Follow button or Edit button */}
        <div className="mt-4">
          {currentUser && currentUser.id !== profile.id ? (
            <FollowButton currentUserId={currentUser.id} targetUserId={profile.id} />
          ) : currentUser?.id === profile.id ? (
            <button
              onClick={() => router.push('/profile/edit')}
              className="px-6 py-2 rounded-full bg-zinc-800 text-white text-sm font-semibold hover:bg-zinc-700 transition"
            >
              Edit Profile
            </button>
          ) : null}
        </div>
      </div>

      {/* Pins */}
      <div className="px-4 pb-10">
        <PinGrid pins={pins} currentUserId={currentUser?.id} />
      </div>
    </div>
  )
}