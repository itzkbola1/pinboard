'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function UploadPin({ user, onSuccess }: { user: any, onSuccess: () => void }) {
  const supabase = createClient()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (selected) {
      setFile(selected)
      setPreview(URL.createObjectURL(selected))
    }
  }

  const handleUpload = async () => {
    if (!file || !title) {
      setError('Please add a title and image')
      return
    }

    setLoading(true)
    setError('')

    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}/${Date.now()}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('pins')
      .upload(fileName, file)

    if (uploadError) {
      setError(uploadError.message)
      setLoading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('pins')
      .getPublicUrl(fileName)

    const { error: dbError } = await supabase.from('pins').insert({
      user_id: user.id,
      image_url: publicUrl,
      title,
      description,
    })

    if (dbError) {
      setError(dbError.message)
      setLoading(false)
      return
    }

    setLoading(false)
    onSuccess()
  }

  return (
    <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
      <h2 className="text-xl font-bold mb-4">Upload a Pin</h2>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      <div
        onClick={() => document.getElementById('fileInput')?.click()}
        className="w-full h-48 bg-zinc-800 rounded-xl flex items-center justify-center cursor-pointer hover:bg-zinc-700 transition mb-4 overflow-hidden"
      >
        {preview ? (
          <img src={preview} alt="preview" className="w-full h-full object-cover rounded-xl" />
        ) : (
          <p className="text-gray-400 text-sm">Click to select an image</p>
        )}
      </div>
      <input id="fileInput" type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

      <div className="flex flex-col gap-3">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="bg-zinc-800 text-white px-4 py-3 rounded-lg outline-none border border-zinc-700 focus:border-white transition"
        />
        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="bg-zinc-800 text-white px-4 py-3 rounded-lg outline-none border border-zinc-700 focus:border-white transition resize-none h-24"
        />
        <button
          onClick={handleUpload}
          disabled={loading}
          className="bg-white text-black font-semibold py-3 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
        >
          {loading ? 'Uploading...' : 'Upload Pin'}
        </button>
      </div>
    </div>
  )
}