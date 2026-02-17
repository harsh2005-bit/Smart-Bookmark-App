'use client'

import React, { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function TopBar({ 
    onAddBookmark, 
    viewMode, 
    setViewMode 
  }: { 
    onAddBookmark: (title: string, url: string) => Promise<void>,
    viewMode: 'grid' | 'list',
    setViewMode: (val: 'grid' | 'list') => void 
  }) {
  
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return
    
    setLoading(true)
    
    // Simple mock title fetch or default
    let finalTitle = title.trim()
    if (!finalTitle) {
        try {
            finalTitle = new URL(url).hostname
        } catch {
            finalTitle = "New Link"
        }
    }
    
    await onAddBookmark(finalTitle, url)
    
    setUrl('')
    setTitle('')
    setLoading(false)
    setIsExpanded(false)
  }

  const handleFocus = () => setIsExpanded(true)
  
  return (
    <header className="sticky top-0 z-30 bg-[#0F0F10]/95 backdrop-blur-md border-b border-[#1F1F22] px-6 h-16 flex items-center justify-between gap-4">
        
        {/* Left: Quick Add Input (Pindrop Style) */}
        <div className="flex-1 max-w-2xl relative group">
            <motion.div 
                layout
                className={`relative flex items-center bg-[#18181B] border transition-all duration-200 rounded-lg overflow-hidden ${
                    isExpanded 
                    ? 'border-blue-500/30 ring-4 ring-blue-500/10 shadow-lg' 
                    : 'border-[#27272A] hover:border-zinc-600'
                }`}
            >
                {/* Icon */}
                <div className="pl-3 pr-2 text-zinc-500">
                    <Plus className="h-4 w-4" />
                </div>
                
                {/* Main Input */}
                <form onSubmit={handleAdd} className="flex-1 flex items-center h-10 w-full">
                    <input 
                        type="url" 
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        onFocus={handleFocus}
                        placeholder="Paste a URL to save..."
                        className="w-full bg-transparent border-none outline-none text-sm text-zinc-200 placeholder:text-zinc-500 h-full"
                    />
                    
                    {/* Expanded Controls */}
                    <AnimatePresence>
                        {isExpanded && (
                            <motion.div 
                                initial={{ opacity: 0, width: 0 }}
                                animate={{ opacity: 1, width: 'auto' }}
                                exit={{ opacity: 0, width: 0 }}
                                className="flex items-center gap-2 pr-2"
                            >
                                <div className="h-4 w-[1px] bg-zinc-700 mx-1" />
                                <input 
                                    type="text" 
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Title (opt)"
                                    className="w-32 bg-transparent text-xs text-zinc-300 placeholder:text-zinc-600 outline-none"
                                />
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors whitespace-nowrap"
                                >
                                    {loading ? 'Saving...' : 'Save'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsExpanded(false)}
                                    className="p-1 hover:bg-zinc-700/50 rounded-md text-zinc-400"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </form>
            </motion.div>
        </div>
        
        {/* Right: View Toggles */}
        <div className="flex items-center gap-1 bg-[#18181B] p-1 rounded-lg border border-[#27272A]">
            <ViewToggle 
                icon="grid" 
                active={viewMode === 'grid'} 
                onClick={() => setViewMode('grid')} 
            />
            <ViewToggle 
                icon="list" 
                active={viewMode === 'list'} 
                onClick={() => setViewMode('list')} 
            />
        </div>
    </header>
  )
}

function ViewToggle({ icon, active, onClick }: { icon: 'grid' | 'list', active: boolean, onClick: () => void }) {
    return (
        <button 
            onClick={onClick}
            className={`p-1.5 rounded-md transition-all duration-200 ${
                active 
                ? 'bg-zinc-700/50 text-white shadow-sm' 
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
            }`}
        >
            {icon === 'grid' ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
            ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
            )}
        </button>
    )
}
