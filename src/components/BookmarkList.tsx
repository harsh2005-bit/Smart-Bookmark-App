'use client'

import { Trash2, Link as LinkIcon, ExternalLink, Star, Clock, RotateCcw } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import BookmarkIcon from './BookmarkIcon'

export interface Bookmark {
  id: string
  title: string
  url: string
  created_at: string
  is_favorite: boolean
  is_read_later: boolean
  is_trashed: boolean
  tags: string[] | null
}

interface BookmarkListProps {
  bookmarks: Bookmark[]
  viewMode: 'grid' | 'list'
  activeFilter: string
  onDelete: (id: string, e: React.MouseEvent) => void
  onToggleFavorite: (id: string, e: React.MouseEvent) => void
  onToggleReadLater: (id: string, e: React.MouseEvent) => void
  onRestore: (id: string, e: React.MouseEvent) => void
}

export default function BookmarkList({ 
  bookmarks, 
  viewMode = 'grid',
  activeFilter = 'all',
  onDelete,
  onToggleFavorite,
  onToggleReadLater,
  onRestore
}: BookmarkListProps) {
  
  // Filter Logic
  const filteredBookmarks = bookmarks.filter(b => {
      if (activeFilter === 'trash') {
          return b.is_trashed
      }
      
      if (b.is_trashed) return false

      if (activeFilter === 'all') return true
      if (activeFilter === 'favorites') return b.is_favorite
      if (activeFilter === 'read_later') return b.is_read_later
      if (activeFilter.startsWith('tag:')) {
          const tag = activeFilter.replace('tag:', '')
          return b.tags?.includes(tag) ?? false
      }
      return false
  })

  // Empty State
  if (filteredBookmarks.length === 0) {
      const isFilterEmpty = bookmarks.some(b => !b.is_trashed) && activeFilter !== 'all'
      
      return (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-32 text-zinc-500"
          >
              <div className="h-16 w-16 bg-zinc-800/50 rounded-full flex items-center justify-center mb-4 text-zinc-600">
                {activeFilter === 'trash' ? <Trash2 className="h-8 w-8" /> : <LinkIcon className="h-8 w-8" />}
              </div>
              <h3 className="text-sm font-medium text-zinc-400 mb-1">
                  {activeFilter === 'trash' 
                     ? "Trash is empty" 
                     : isFilterEmpty 
                        ? `No bookmarks in "${activeFilter.replace('tag:', '#')}"` 
                        : "Collection is empty"}
              </h3>
              <p className="text-zinc-600 max-w-xs text-center text-xs">
                  {isFilterEmpty ? "Try switching to All Bookmarks" : "Paste a URL above to add your first bookmark."}
              </p>
          </motion.div>
      )
  }

  return (
    <motion.div 
        layout
        className={viewMode === 'grid' 
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" 
            : "flex flex-col gap-2"
        }
    >
      <AnimatePresence mode='popLayout'>
        {filteredBookmarks.map((bookmark, index) => (
            <BookmarkItem 
                key={bookmark.id} 
                bookmark={bookmark} 
                index={index} 
                viewMode={viewMode} 
                onDelete={onDelete}
                onToggleFavorite={onToggleFavorite}
                onToggleReadLater={onToggleReadLater}
                onRestore={onRestore}
            />
        ))}
      </AnimatePresence>
    </motion.div>
  )
}

function BookmarkItem({ 
    bookmark, 
    index, 
    viewMode, 
    onDelete,
    onToggleFavorite,
    onToggleReadLater,
    onRestore
}: { 
    bookmark: Bookmark, 
    index: number, 
    viewMode: 'grid' | 'list', 
    onDelete: (id: string, e: React.MouseEvent) => void,
    onToggleFavorite: (id: string, e: React.MouseEvent) => void,
    onToggleReadLater: (id: string, e: React.MouseEvent) => void,
    onRestore: (id: string, e: React.MouseEvent) => void
}) {
    const hostname = (() => {
        try { return new URL(bookmark.url).hostname } catch { return '' }
    })()

    const variants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0, transition: { delay: index * 0.03 } },
        exit: { opacity: 0, scale: 0.95, transition: { duration: 0.15 } }
    }

    if (viewMode === 'list') {
        return (
            <motion.div
                layout
                variants={variants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="group flex items-center gap-4 p-3 bg-[#18181B] border border-[#27272A] rounded-lg transition-all duration-300 ease-out hover:bg-[#222225] hover:border-zinc-500 hover:-translate-y-1 hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] cursor-pointer"
            >
                <a href={bookmark.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 flex-1 min-w-0">
                    <BookmarkIcon url={bookmark.url} title={bookmark.title} className="h-8 w-8 rounded-md shrink-0" />
                    <div className="flex-1 min-w-0 flex items-center gap-4">
                        <h4 className="text-sm font-medium text-zinc-200 truncate group-hover:text-blue-400 transition-colors max-w-[40%]">
                            {bookmark.title}
                        </h4>
                        <span className="text-xs text-zinc-500 truncate flex-1 font-mono opacity-60">
                            {hostname}
                        </span>
                         {/* Tags - List View */}
                         {bookmark.tags && bookmark.tags.length > 0 && (
                            <div className="hidden md:flex items-center gap-2">
                                {bookmark.tags.slice(0, 3).map(tag => (
                                    <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-zinc-800 text-zinc-400 rounded-md">#{tag}</span>
                                ))}
                            </div>
                        )}
                        <span className="text-[11px] text-zinc-600 whitespace-nowrap hidden sm:block">
                            {new Date(bookmark.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                    </div>
                </a>
                <div className="flex items-center gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
                    <BookmarkActions 
                        bookmark={bookmark}
                        onDelete={onDelete}
                        onToggleFavorite={onToggleFavorite}
                        onToggleReadLater={onToggleReadLater}
                        onRestore={onRestore}
                    />
                </div>
            </motion.div>
        )
    }

    return (
        <motion.div
            layout
            variants={variants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="group relative flex flex-col bg-[#18181B] border border-[#27272A] rounded-xl overflow-hidden transition-all duration-300 ease-out hover:border-zinc-500 hover:bg-[#202023] hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.7)] hover:shadow-blue-500/10 cursor-pointer h-full"
        >
             {/* Actions Floating (Outside Anchor) */}
             <div className="absolute top-2 right-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 flex gap-1 z-20 bg-black/60 backdrop-blur-md rounded-lg p-1 border border-white/10 shadow-sm">
                 <BookmarkActions 
                    bookmark={bookmark}
                    onDelete={onDelete}
                    onToggleFavorite={onToggleFavorite}
                    onToggleReadLater={onToggleReadLater}
                    onRestore={onRestore}
                />
             </div>

             <a href={bookmark.url} target="_blank" rel="noopener noreferrer" className="flex flex-col h-full">
                <div className="relative h-32 w-full bg-zinc-900 border-b border-[#27272A] overflow-hidden group-hover:opacity-90 transition-opacity">
                    <BookmarkIcon url={bookmark.url} title={bookmark.title} className="h-full w-full object-cover" />
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                        <h4 className="text-sm font-medium text-zinc-200 line-clamp-2 leading-snug mb-2 group-hover:text-blue-400 transition-colors">
                            {bookmark.title}
                        </h4>
                        {/* Tags - Grid View */}
                        {bookmark.tags && bookmark.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                                {bookmark.tags.slice(0, 3).map(tag => (
                                    <span key={tag} className="text-[9px] px-1.5 py-0.5 bg-zinc-800 text-zinc-500 rounded-md">#{tag}</span>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-[#27272A]">
                         <BookmarkIcon url={bookmark.url} title={bookmark.title} className="h-4 w-4 rounded-sm shrink-0" />
                         <span className="text-xs text-zinc-500 truncate font-medium flex-1">{hostname}</span>
                         <span className="text-[10px] text-zinc-600">
                            {new Date(bookmark.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                         </span>
                    </div>
                </div>
             </a>
        </motion.div>
    )
}

function BookmarkActions({ 
    bookmark, 
    onDelete,
    onToggleFavorite,
    onToggleReadLater,
    onRestore
}: { 
    bookmark: Bookmark, 
    onDelete: (id: string, e: React.MouseEvent) => void,
    onToggleFavorite: (id: string, e: React.MouseEvent) => void,
    onToggleReadLater: (id: string, e: React.MouseEvent) => void,
    onRestore: (id: string, e: React.MouseEvent) => void
}) {
    return (
        <div className="flex items-center gap-0.5">
            {!bookmark.is_trashed && (
                <>
                    <ActionButton 
                        onClick={(e) => onToggleFavorite(bookmark.id, e)}
                        active={bookmark.is_favorite}
                        colorClass="text-yellow-400 hover:bg-yellow-400/10"
                        title="Toggle Favorite"
                    >
                        <Star className={`h-4 w-4 ${bookmark.is_favorite ? 'fill-current' : ''}`} />
                    </ActionButton>
                    <ActionButton 
                        onClick={(e) => onToggleReadLater(bookmark.id, e)}
                        active={bookmark.is_read_later}
                        colorClass="text-blue-400 hover:bg-blue-400/10"
                        title="Read Later"
                    >
                        <Clock className={`h-4 w-4 ${bookmark.is_read_later ? 'fill-current' : ''}`} />
                    </ActionButton>
                </>
            )}
            
            {bookmark.is_trashed ? (
                // Trash Actions
                 <>
                    <ActionButton 
                         onClick={(e) => onRestore(bookmark.id, e)}
                         colorClass="text-green-400 hover:bg-green-400/10"
                         title="Restore"
                    >
                        <RotateCcw className="h-4 w-4" />
                    </ActionButton>
                    <ActionButton 
                         onClick={(e) => onDelete(bookmark.id, e)}
                         colorClass="text-red-500 hover:bg-red-500/10"
                         title="Delete Forever"
                    >
                        <Trash2 className="h-4 w-4" />
                    </ActionButton>
                </>
            ) : (
                // Normal Delete
                <ActionButton 
                     onClick={(e) => onDelete(bookmark.id, e)}
                     colorClass="text-red-400 hover:bg-red-400/10"
                     title="Move to Trash"
                >
                    <Trash2 className="h-4 w-4" />
                </ActionButton>
            )}
            
            <motion.a 
                whileTap={{ scale: 0.9 }}
                href={bookmark.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-1.5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700 rounded-md transition-colors"
                title="Open Link"
            >
                <ExternalLink className="h-4 w-4" />
            </motion.a>
        </div>
    )
}

function ActionButton({ 
    onClick, 
    children, 
    active, 
    colorClass, 
    title 
}: { 
    onClick: (e: React.MouseEvent) => void
    children: React.ReactNode
    active?: boolean
    colorClass?: string
    title: string 
}) {
    return (
        <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={onClick}
            className={`p-1.5 rounded-md transition-colors ${active ? colorClass : 'text-zinc-400 hover:text-white hover:bg-zinc-700'}`}
            title={title}
        >
            {children}
        </motion.button>
    )
}
