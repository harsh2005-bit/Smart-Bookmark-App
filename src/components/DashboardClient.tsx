'use client'

import React, { useState, useEffect } from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import BookmarkList, { type Bookmark } from './BookmarkList'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/utils/supabase/client'

interface DashboardClientProps {
  user: User | null
  initialBookmarks: Bookmark[]
}

export default function DashboardClient({ user, initialBookmarks }: DashboardClientProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [activeFilter, setActiveFilter] = useState('all')
  
  // 1. Centralized State
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks)
  // Ensure supabase client is stable across renders
  const [supabase] = useState(() => createClient())

  // 2. Initial Data Fetch (Ensures fresh data on mount)
  useEffect(() => {
    const fetchBookmarks = async () => {
      const { data } = await supabase
        .from('bookmarks')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (data) setBookmarks(data as Bookmark[])
    }
    fetchBookmarks()
  }, [supabase]) 

  // 3. Realtime Subscription (MANDATORY)
  useEffect(() => {
    const channel = supabase
      .channel('realtime-bookmarks-dashboard')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookmarks' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newBookmark = payload.new as Bookmark
            setBookmarks((prev) => {
              if (prev.some(b => b.id === newBookmark.id)) return prev
              return [newBookmark, ...prev]
            })
          } else if (payload.eventType === 'DELETE') {
            setBookmarks((prev) => prev.filter((b) => b.id !== payload.old.id))
          } else if (payload.eventType === 'UPDATE') {
            setBookmarks((prev) =>
              prev.map((b) => (b.id === payload.new.id ? (payload.new as Bookmark) : b))
            )
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  // --- Actions ---

  const handleAddBookmark = async (title: string, url: string) => {
      const { data, error } = await supabase
          .from('bookmarks')
          .insert([
              { 
                  title, 
                  url,
                  user_id: user?.id
              }
          ])
          .select()

      if (error) {
          console.error('Error adding bookmark:', error.message)
      } else if (data) {
          // Ensure local state has defaults even if DB schema is lagging
          const newBookmark = { 
              is_favorite: false, 
              is_read_later: false, 
              is_trashed: false, 
              tags: [], // Fallback
              ...data[0] 
          } as Bookmark
          
          setBookmarks((prev) => {
             if (prev.some(b => b.id === newBookmark.id)) return prev
             return [newBookmark, ...prev]
          })
      }
  }

  const handleToggleFavorite = async (id: string, e: React.MouseEvent) => {
      e.preventDefault(); e.stopPropagation()
      const bookmark = bookmarks.find(b => b.id === id)
      if (!bookmark) return

      // Optimistic Update
      const newValue = !bookmark.is_favorite
      setBookmarks(prev => prev.map(b => b.id === id ? { ...b, is_favorite: newValue } : b))

      await supabase.from('bookmarks').update({ is_favorite: newValue }).eq('id', id)
  }

  const handleToggleReadLater = async (id: string, e: React.MouseEvent) => {
      e.preventDefault(); e.stopPropagation()
      const bookmark = bookmarks.find(b => b.id === id)
      if (!bookmark) return

      const newValue = !bookmark.is_read_later
      setBookmarks(prev => prev.map(b => b.id === id ? { ...b, is_read_later: newValue } : b))

      await supabase.from('bookmarks').update({ is_read_later: newValue }).eq('id', id)
  }

  const handleDeleteBookmark = async (id: string, e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation()
    const bookmark = bookmarks.find(b => b.id === id)
    if (!bookmark) return

    if (bookmark.is_trashed) {
        // PERMANENT DELETE
        setBookmarks((prev) => prev.filter(b => b.id !== id))
        await supabase.from('bookmarks').delete().eq('id', id)
    } else {
        // SOFT DELETE (Move to Trash)
        setBookmarks(prev => prev.map(b => b.id === id ? { ...b, is_trashed: true } : b))
        await supabase.from('bookmarks').update({ is_trashed: true }).eq('id', id)
    }
  }

  const handleRestore = async (id: string, e: React.MouseEvent) => {
      e.preventDefault(); e.stopPropagation()
      // Optimistic Restore
      setBookmarks(prev => prev.map(b => b.id === id ? { ...b, is_trashed: false } : b))
      await supabase.from('bookmarks').update({ is_trashed: false }).eq('id', id)
  }

  // --- Derived State for Counts ---
  // Calculates counts based on CURRENT local state (instant feedback)
  const counts = {
      all: bookmarks.filter(b => !b.is_trashed).length,
      favorites: bookmarks.filter(b => b.is_favorite && !b.is_trashed).length,
      readLater: bookmarks.filter(b => b.is_read_later && !b.is_trashed).length,
      trash: bookmarks.filter(b => b.is_trashed).length,
      
      // Calculate tag usage
      tags: bookmarks.filter(b => !b.is_trashed).reduce((acc, b) => {
          b.tags?.forEach(tag => {
              if (tag) acc[tag] = (acc[tag] || 0) + 1
          })
          return acc
      }, {} as Record<string, number>)
  }

  return (
    <div className="flex h-screen bg-[#0F0F10] text-[#E0E0E0] font-sans selection:bg-blue-500/30 overflow-hidden">
      {/* Pindrop Sidebar */}
      <Sidebar 
        user={user} 
        counts={counts}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-screen bg-[#0F0F10] relative">
         {/* Top Utility Bar */}
         <TopBar 
            onAddBookmark={handleAddBookmark} 
            viewMode={viewMode} 
            setViewMode={setViewMode} 
         />

         {/* Scrollable Content */}
         <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
            <div className="max-w-[1920px] mx-auto w-full p-4 sm:p-6 lg:p-8">
                <BookmarkList 
                    bookmarks={bookmarks} 
                    viewMode={viewMode} 
                    activeFilter={activeFilter}
                    onDelete={handleDeleteBookmark}
                    onToggleFavorite={handleToggleFavorite}
                    onToggleReadLater={handleToggleReadLater}
                    onRestore={handleRestore}
                />
            </div>
         </div>
      </main>
    </div>
  )
}
