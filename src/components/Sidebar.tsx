'use client'

import React from 'react'
import { LayoutGrid, Trash2, Folder, Hash, Star, Clock, LogOut } from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/utils/supabase/client'

// ... (SidebarCounts interface remains same)

export interface SidebarCounts {
  all: number
  favorites: number
  readLater: number
  trash: number
  tags: Record<string, number>
}

interface SidebarProps {
  user: User | null
  counts: SidebarCounts
  activeFilter: string
  onFilterChange: (filter: string) => void
}

export default function Sidebar({ user, counts, activeFilter, onFilterChange }: SidebarProps) {
  return (
    <aside className="w-[260px] shrink-0 border-r border-[#1F1F22] bg-[#0F0F10] hidden md:flex flex-col h-screen sticky top-0">

      {/* Brand / Logo Area */}
      <div className="h-14 flex items-center px-4 border-b border-[#1F1F22]">
         <div className="flex items-center gap-2.5">
            <div className="bg-blue-600/10 p-1.5 rounded-lg">
                <LayoutGrid className="h-5 w-5 text-blue-500" />
            </div>
            <span className="font-semibold text-[13px] text-zinc-200 tracking-wide">PINDROP</span>
         </div>
      </div>
      
      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto py-6 px-3 space-y-8 scrollbar-hide">
          
          {/* Main Collections */}
          <div className="space-y-0.5">
              <h3 className="px-3 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2">Collections</h3>
              
              <SidebarItem 
                icon={Folder} 
                label="All Bookmarks" 
                count={counts.all} 
                active={activeFilter === 'all'}
                onClick={() => onFilterChange('all')}
              />
              <SidebarItem 
                icon={Star} 
                label="Favorites" 
                count={counts.favorites} 
                active={activeFilter === 'favorites'}
                onClick={() => onFilterChange('favorites')}
              />
              <SidebarItem 
                icon={Clock} 
                label="Read Later" 
                count={counts.readLater} 
                active={activeFilter === 'read_later'}
                onClick={() => onFilterChange('read_later')}
              />
              <SidebarItem 
                icon={Trash2} 
                label="Trash" 
                count={counts.trash} 
                active={activeFilter === 'trash'}
                onClick={() => onFilterChange('trash')}
              />
          </div>
          
          {/* Tags Section */}
          <div className="space-y-0.5">
              <h3 className="px-3 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2">Tags</h3>
              
              {Object.keys(counts.tags).length === 0 && (
                  <p className="px-3 text-xs text-zinc-600 italic py-2">No tags yet</p>
              )}

              {Object.entries(counts.tags).map(([tag, count]) => (
                 <SidebarItem 
                    key={tag}
                    icon={Hash} 
                    label={tag} 
                    count={count} 
                    active={activeFilter === `tag:${tag}`}
                    onClick={() => onFilterChange(`tag:${tag}`)}
                 />
              ))}
          </div>
      </div>
      
      {/* Footer / User Profile */}
      <div className="p-3 border-t border-[#1F1F22]">
           <div className="flex items-center gap-3 w-full px-2 py-1">
               {/* Avatar */}
                <div className="h-8 w-8 rounded-full bg-zinc-800 flex-shrink-0 flex items-center justify-center overflow-hidden border border-zinc-700">
                    {user?.user_metadata?.avatar_url ? (
                        <img src={user.user_metadata.avatar_url} alt="Profile" className="h-full w-full object-cover" />
                    ) : (
                        <span className="text-xs font-medium text-zinc-400">
                            {user?.email?.charAt(0).toUpperCase() || 'U'}
                        </span>
                    )}
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-zinc-300 truncate">
                        {user?.user_metadata?.full_name || 'User'}
                    </p>
                    <p className="text-[10px] text-zinc-500 truncate">
                        {user?.email}
                    </p>
                </div>

                {/* Logout Button */}
                <button 
                    onClick={async () => {
                        const supabase = createClient()
                        await supabase.auth.signOut()
                        window.location.reload()
                    }}
                    className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
                    title="Sign Out"
                >
                    <LogOut className="h-4 w-4" />
                </button>
           </div>
      </div>
    </aside>
  )
}

function SidebarItem({ 
    icon: Icon, 
    label, 
    count, 
    active,
    onClick 
}: { 
    icon: React.ElementType, 
    label: string, 
    count?: number, 
    active?: boolean,
    onClick: () => void
}) {
  return (
    <button 
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-all duration-200 group ${active ? 'bg-blue-600/10 text-blue-400 font-medium' : 'text-zinc-400 hover:bg-[#1F1F22] hover:text-zinc-200'}`}
    >
        <Icon className={`h-4 w-4 ${active ? 'text-blue-400' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
        <span className="flex-1 text-left truncate">{label}</span>
        {count !== undefined && (
            <span className={`text-[10px] ${active ? 'text-blue-400/60' : 'text-zinc-600 group-hover:text-zinc-500'}`}>
                {count}
            </span>
        )}
    </button>
  )
}
