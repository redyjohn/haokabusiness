'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Users, DollarSign, FileText, Receipt } from 'lucide-react'

const navigation = [
  { name: '客戶管理', href: '/customers', icon: Users },
  { name: '價格管理', href: '/prices', icon: DollarSign },
  { name: '日報表', href: '/reports', icon: FileText },
  { name: '對帳單', href: '/statements', icon: Receipt },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="border-b bg-background">
      <div className="container mx-auto">
        <div className="flex h-16 items-center space-x-8">
          <Link href="/" className="text-xl font-bold">
            好客帳務系統
          </Link>
          <div className="flex space-x-4">
            {navigation.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex items-center space-x-2 px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}

