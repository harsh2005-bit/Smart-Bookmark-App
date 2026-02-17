
'use client'

import { createClient } from '@/utils/supabase/client'
import { useState } from 'react'
import { Plus, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function AddBookmark() {
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    if (!url.trim()) {
        setError("URL is required")
        setLoading(false)
        return
    }
    
    // Auto-generate title from URL if empty
    let finalTitle = title.trim()
    if (!finalTitle) {
        try {
            const urlObj = new URL(url)
            finalTitle = urlObj.hostname
        } catch {
            setError("Invalid URL")
            setLoading(false)
            return
        }
    }

    const { error: insertError } = await supabase
        .from('bookmarks')
        .insert([{ title: finalTitle, url }])
    
    if (insertError) {
        setError(insertError.message)
    } else {
        setTitle('')
        setUrl('')
        setIsExpanded(false)
    }
    
    setLoading(false)
  }

  return (
    <div className="w-full">
        <motion.div 
            initial={false}
            animate={{ height: isExpanded ? 'auto' : 'auto' }}
            className={`bg-[#18181B] border border-[#27272A] rounded-xl overflow-hidden transition-all duration-200 ${isExpanded ? 'shadow-lg ring-1 ring-blue-500/20' : 'hover:border-zinc-700'}`}
        >
            <form onSubmit={handleSubmit}>
                <div className="flex items-center px-4 h-12">
                    <div className="flex-shrink-0 mr-3 text-zinc-500">
                        {loading ? <Loader2 className="h-5 w-5 animate-spin text-blue-500" /> : <Plus className="h-5 w-5" />}
                    </div>
                    <input
                        type="url"
                        value={url}
                        onFocus={() => setIsExpanded(true)}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="Paste a URL to save..."
                        className="flex-1 bg-transparent border-none outline-none text-sm text-zinc-200 placeholder:text-zinc-500 h-full w-full"
                    />
                </div>

                <AnimatePresence>
                    {isExpanded && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="px-4 pb-4 space-y-3">
                                <div className="h-[1px] bg-[#27272A] w-full mb-3" />
                                
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-zinc-500 w-10">Name:</span>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="Optional title"
                                        className="flex-1 bg-[#0F0F10] border border-[#27272A] rounded-md px-3 py-1.5 text-sm text-zinc-300 focus:border-zinc-600 outline-none transition-colors"
                                    />
                                </div>
                                
                                <div className="flex justify-between items-center pt-2">
                                    {error ? (
                                        <span className="text-xs text-red-400">{error}</span>
                                    ) : (
                                        <span className="text-xs text-zinc-600">Enter URL to auto-save</span>
                                    )}
                                    
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setIsExpanded(false)}
                                            className="px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-md text-xs font-medium transition-colors disabled:opacity-50"
                                        >
                                            Save Bookmark
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </form>
        </motion.div>
    </div>
  )
}
