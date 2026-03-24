import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-6xl font-bold mb-4">📌 Pinboard</h1>
        <p className="text-gray-400 text-xl mb-8">
          Discover and share beautiful images with the world.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/signup"
            className="bg-white text-black px-8 py-3 rounded-full font-semibold hover:bg-gray-200 transition"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="bg-zinc-800 text-white px-8 py-3 rounded-full font-semibold hover:bg-zinc-700 transition"
          >
            Log In
          </Link>
        </div>
      </div>
    </div>
  )
}