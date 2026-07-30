'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function SearchBar() {
  const [query, setQuery] = useState('')
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return
    router.push(`/chord?search=${encodeURIComponent(trimmed)}`)
  }

  return (
    <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-2xl mx-auto mb-8">
      <div className="relative flex-1 w-full">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul lagu atau artis..."
          className="w-full pl-12 pr-4 py-4 border border-white/30 rounded-full text-base focus:outline-none focus:ring-2 focus:ring-white/50 bg-white/90 backdrop-blur-sm shadow-lg text-gray-800 placeholder-gray-500"
        />
      </div>
      <Button type="submit" className="bg-[#186F65] hover:bg-[#0f4c44] text-white px-8 py-4 rounded-full text-base shadow-lg">
        Cari
      </Button>
    </form>
  )
}
