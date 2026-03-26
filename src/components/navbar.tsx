'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Video, Plus, Library, LogOut, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase-client'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/', label: 'Home', icon: Zap },
  { href: '/library', label: 'Library', icon: Library },
]

const createItems = [
  { href: '/create/quick', label: 'Quick Create' },
  { href: '/create/dub', label: 'Dubbing' },
  { href: '/create/avatar', label: 'Avatar' },
]

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <Video className="h-5 w-5 text-primary" />
          LipSync
        </Link>

        <div className="flex items-center gap-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                variant={pathname === item.href ? 'secondary' : 'ghost'}
                size="sm"
                className="gap-1"
              >
                <item.icon className="h-4 w-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </Button>
            </Link>
          ))}

          <div className="relative group">
            <Button size="sm" className="gap-1">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Create</span>
            </Button>
            <div className="absolute right-0 top-full mt-1 hidden group-hover:block z-50">
              <div className="min-w-[160px] rounded-md border bg-popover p-1 shadow-md">
                {createItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'block rounded-sm px-3 py-2 text-sm hover:bg-accent transition-colors',
                      pathname === item.href && 'bg-accent'
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <Button variant="ghost" size="icon" onClick={handleLogout} title="Sign out">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </nav>
  )
}
