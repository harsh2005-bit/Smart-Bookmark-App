'use client'

import React, { useState } from 'react'
import { Globe } from 'lucide-react'

interface BookmarkIconProps {
  url: string
  title: string
  className?: string
  priority?: boolean // If true, we could use higher priority loading strategies (not used with standard img tag but good for API)
}

export default function BookmarkIcon({ url, title, className = "h-4 w-4" }: BookmarkIconProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  // 1. URL Parsing Logic
  const hostname = (() => {
    try {
      return new URL(url).hostname
    } catch {
      return ''
    }
  })()

  // 2. Fallback for invalid URLs
  if (!hostname) {
    return <FallbackIcon title={title} className={className} />
  }

  // 3. Option A: Google Favicon Service
  // Using sz=128 provides high enough resolution for both list icons and grid covers
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`

  return (
    <div className={`relative overflow-hidden rounded-md shrink-0 bg-gradient-to-br from-zinc-800 to-zinc-900 ring-1 ring-inset ring-white/5 ${className}`}>
      
      {/* Primary Image */}
      {!hasError && (
        <img 
          src={faviconUrl} 
          alt={`Icon for ${title}`}
          className={`h-full w-full object-contain p-[12%] transition-all duration-500 ease-out ${
            isLoading ? 'opacity-0 scale-90 blur-md' : 'opacity-100 scale-100 blur-0'
          }`}
          onLoad={() => setIsLoading(false)}
          onError={() => setHasError(true)}
          decoding="async"
        />
      )}

      {/* Loading Skeleton / Fallback State */}
      {(isLoading || hasError) && (
        <div className={`absolute inset-0 flex items-center justify-center ${isLoading ? 'animate-pulse' : ''}`}>
           <FallbackIcon title={title} className="h-full w-full" />
        </div>
      )}
    </div>
  )
}

function FallbackIcon({ title, className }: { title: string, className?: string }) {
  return (
    <div className={`flex items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-900 text-zinc-500 font-bold select-none ${className}`}>
       {title && title.trim().length > 0 ? (
           <span className="opacity-50 text-[50%]">{title.charAt(0).toUpperCase()}</span>
       ) : (
           <Globe className="w-[50%] h-[50%] opacity-20" />
       )}
    </div>
  )
}
