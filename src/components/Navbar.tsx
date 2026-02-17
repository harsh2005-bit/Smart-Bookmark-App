
'use client'

import { createClient } from '@/utils/supabase/client'
import { LogOut, User as UserIcon, BookMarked } from 'lucide-react'
import { useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'

export default function Navbar({ user }: { user: User | null }) {
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.refresh()
  }

  return (
    <nav className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 justify-between items-center">
          <div className="flex items-center gap-2">
            <BookMarked className="h-5 w-5 text-white" />
            <span className="text-sm font-semibold text-white tracking-wide">
              Smart Bookmarks
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 pl-4 border-l border-zinc-800 h-6">
                <div className="flex items-center gap-2">
                    {user?.user_metadata?.avatar_url ? (
                        <img src={user.user_metadata.avatar_url} alt="Profile" className="h-6 w-6 rounded-full ring-1 ring-zinc-800" />
                    ) : (
                        <div className="h-6 w-6 rounded-full bg-zinc-800 flex items-center justify-center">
                            <UserIcon className="h-3 w-3 text-zinc-400" />
                        </div>
                    )}
                    <span className="text-xs font-medium text-zinc-400 max-w-[150px] truncate hidden sm:block">
                        {user?.email}
                    </span>
                </div>
                
                <button
                  onClick={handleSignOut}
                  className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-md transition-all"
                  title="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
