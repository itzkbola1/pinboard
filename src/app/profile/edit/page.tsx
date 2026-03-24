'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function EditProfilePage() {
  const supabase = createClient()
  const router = useRouter()

  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [bio, setBio] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (data) {
        setUsername(data.username || '')
        setFullName(data.full_name || '')
        setBio(data.bio || '')
      }
    }
    fetchProfile()
  }, [])

  const handleSave = async () => {
    setLoading(true)
    setMessage('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('profiles')
      .update({ username, full_name: fullName, bio })
      .eq('id', user.id)

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Profile updated!')
      setTimeout(() => router.push(`/profile/${username}`), 1000)
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <h1
          onClick={() => router.push('/dashboard')}
          className="text-xl font-bold cursor-pointer"
        >
          📌 Pinboard
        </h1>
      </nav>

      <div className="max-w-lg mx-auto px-4 py-10">
        <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>

        {message && (
          <p className={`mb-4 text-sm ${message === 'Profile updated!' ? 'text-green-400' : 'text-red-400'}`}>
            {message}
          </p>
        )}

        <div className="flex flex-col gap-4">
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-zinc-900 text-white px-4 py-3 rounded-lg outline-none border border-zinc-700 focus:border-white transition"
            />
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-zinc-900 text-white px-4 py-3 rounded-lg outline-none border border-zinc-700 focus:border-white transition"
            />
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-zinc-900 text-white px-4 py-3 rounded-lg outline-none border border-zinc-700 focus:border-white transition resize-none h-28"
            />
          </div>
          <button
            onClick={handleSave}
            disabled={loading}
            className="bg-white text-black font-semibold py-3 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            onClick={() => router.back()}
            className="text-gray-400 hover:text-white text-sm text-center transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}