'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import UploadPin from '@/components/UploadPin'
import PinGrid from '@/components/PinGrid'

export default function DashboardPage() {
  const supabase = createClient()
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [pins, setPins] = useState<any[]>([])
  const [showUpload, setShowUpload] = useState(false)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
      } else {
        setUser(user)
        fetchPins()
      }
    }
    getUser()
  }, [])

  const fetchPins = async () => {
    const { data } = await supabase
      .from('pins')
      .select('*, profiles(username, avatar_url)')
      .order('created_at', { ascending: false })
    if (data) setPins(data)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <h1 className="text-xl font-bold cursor-pointer" onClick={() => router.push('/dashboard')}>📌 Pinboard</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="bg-white text-black px-4 py-2 rounded-full text-sm font-semibold hover:bg-gray-200 transition"
          >
            + Upload
          </button>

          <button
            onClick={() => router.push(`/profile/${user?.user_metadata?.username}`)}
            className="text-gray-400 hover:text-white text-sm transition"
          >
            Profile
          </button>
          <button
            onClick={handleLogout}
            className="text-gray-400 hover:text-white text-sm transition"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Upload form */}
      {showUpload && (
        <div className="max-w-lg mx-auto mt-8 px-4">
          <UploadPin user={user} onSuccess={() => { setShowUpload(false); fetchPins() }} />
        </div>
      )}

      {/* Pin grid */}
      <div className="px-4 py-8">
        <PinGrid pins={pins} currentUserId={user?.id} />
      </div>
    </div>
  )
}