'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

const SITE_URL = 'https://chordtale.my.id'

export interface Crumb {
  label: string
  href?: string
}

interface BreadcrumbsProps {
  items: Crumb[]
  dark?: boolean
  className?: string
}

// Breadcrumb navigasi (visible) + JSON-LD BreadcrumbList (SEO).
// Item terakhir = halaman saat ini (tidak di-link).
export default function Breadcrumbs({ items, dark = false, className = '' }: BreadcrumbsProps) {
  const crumbs: Crumb[] = [{ label: 'Beranda', href: '/' }, ...items]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: `${SITE_URL}${c.href}` } : {}),
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav aria-label="Breadcrumb" className={`text-sm ${className}`}>
        <ol className="flex flex-wrap items-center gap-1.5">
          {crumbs.map((crumb, i) => {
            const isLast = i === crumbs.length - 1
            return (
              <li key={i} className="flex items-center gap-1.5">
                {i > 0 && (
                  <ChevronRight
                    className={`h-3.5 w-3.5 ${dark ? 'text-gray-500' : 'text-gray-400'}`}
                  />
                )}
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className={`transition-colors ${
                      dark ? 'text-gray-300 hover:text-white' : 'text-[#186F65] hover:underline'
                    }`}
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    aria-current="page"
                    className={dark ? 'text-gray-400' : 'text-gray-600'}
                  >
                    {crumb.label}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}
