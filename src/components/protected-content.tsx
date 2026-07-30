'use client'

import { useEffect, useRef } from 'react'

interface ProtectedContentProps {
  children: React.ReactNode
  songId?: number
  className?: string
}

export function ProtectedContent({ children, songId, className }: ProtectedContentProps) {
  const contentRef = useRef<HTMLDivElement>(null)

  const logAttempt = async (actionType: string) => {
    try {
      await fetch('/api/copy-attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songId, actionType }),
      })
    } catch (e) {
      console.error('Failed to log attempt:', e)
    }
  }

  useEffect(() => {
    const handleCopy = (e: ClipboardEvent) => {
      if (contentRef.current?.contains(e.target as Node)) {
        e.preventDefault()
        logAttempt('COPY_ATTEMPT')
        alert('Konten chord dilindungi dan tidak dapat disalin.')
      }
    }

    const handleCut = (e: ClipboardEvent) => {
      if (contentRef.current?.contains(e.target as Node)) {
        e.preventDefault()
        logAttempt('COPY_ATTEMPT')
        alert('Konten chord dilindungi dan tidak dapat dipotong.')
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (contentRef.current?.contains(document.activeElement) || !contentRef.current) {
        if ((e.ctrlKey || e.metaKey) && ['c', 'x', 's', 'u', 'p'].includes(e.key.toLowerCase())) {
          e.preventDefault()
          logAttempt('COPY_ATTEMPT')
          if (['c', 'x'].includes(e.key.toLowerCase())) {
            alert('Konten chord dilindungi dan tidak dapat disalin.')
          }
        }
      }
    }

    const handleContextMenu = (e: MouseEvent) => {
      if (contentRef.current?.contains(e.target as Node)) {
        e.preventDefault()
      }
    }

    document.addEventListener('copy', handleCopy)
    document.addEventListener('cut', handleCut)
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('contextmenu', handleContextMenu)

    return () => {
      document.removeEventListener('copy', handleCopy)
      document.removeEventListener('cut', handleCut)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('contextmenu', handleContextMenu)
    }
  }, [songId])

  return (
    <div
      ref={contentRef}
      className={`protected-content ${className || ''}`}
      onDragStart={(e) => e.preventDefault()}
      onDrop={(e) => e.preventDefault()}
    >
      {children}
    </div>
  )
}
