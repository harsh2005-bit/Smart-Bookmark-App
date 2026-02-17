
'use client'

import { createClient } from '@/utils/supabase/client'
import { useState } from 'react'
import { Disc } from 'lucide-react'

export default function LoginForm() {
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const handleLogin = async () => {
    setLoading(true)
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${location.origin}/auth/callback`,
        queryParams: {
            access_type: 'offline',
            prompt: 'consent',
        },
      },
    })
  }

  return (
    <div className="w-full bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-2xl shadow-2xl p-8 sm:p-10 space-y-8 animate-in fade-in zoom-in duration-300">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 shadow-inner group transition-all duration-300 hover:bg-indigo-500/20">
          <Disc className="h-8 w-8 text-indigo-400 animate-spin-slow group-hover:text-indigo-300" />
        </div>
        <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white bg-clip-text text-transparent bg-gradient-to-b from-white to-white/70">
            Welcome Back
            </h2>
            <p className="text-sm text-slate-400">
            Sign in to manage your smart bookmarks
            </p>
        </div>
      </div>

      <div className="space-y-6">
        <button
          onClick={handleLogin}
          disabled={loading}
          className="relative flex w-full items-center justify-center gap-3 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-sm transition-all hover:bg-slate-50 hover:shadow-md hover:scale-[1.01] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-70 disabled:cursor-not-allowed group/btn"
        >
          {loading ? (
            <svg className="h-5 w-5 animate-spin text-slate-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
             <svg className="h-5 w-5 transition-transform group-hover/btn:scale-110" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
             </svg>
          )}
          <span>{loading ? 'Connecting...' : 'Continue with Google'}</span>
        </button>

        <div className="relative pt-2">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-slate-700/50"></div>
            </div>
            <div className="relative flex justify-center">
                <span className="bg-slate-900/40 px-3 text-xs text-slate-500 backdrop-blur-xl">Protected by Supabase Auth</span>
            </div>
        </div>
      </div>
    </div>
  )
}
