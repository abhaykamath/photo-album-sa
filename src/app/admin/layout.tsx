import Link from 'next/link'
import { logout } from './actions'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 bg-card border-b border-border/60">
        <div className="px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-semibold tracking-tight text-foreground">S&amp;A Admin</span>
            <Separator orientation="vertical" className="h-4" />
            <span className="text-muted-foreground text-sm hidden sm:inline">Photo Manager</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" render={<Link href="/" />} nativeButton={false}>
              ← Back to site
            </Button>
            <form action={logout}>
              <Button type="submit" variant="outline" size="sm">
                Logout
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="flex-1">{children}</div>
    </div>
  )
}
