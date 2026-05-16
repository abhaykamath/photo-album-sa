import Link from 'next/link'
import { logout } from './actions'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-gray-900 text-white px-6 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <span className="font-semibold tracking-tight">S&amp;A Admin</span>
          <span className="text-gray-600 text-sm hidden sm:inline">Photo Manager</span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            ← Back to site
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="text-sm bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-lg transition-colors"
            >
              Logout
            </button>
          </form>
        </div>
      </header>

      <div className="flex-1">{children}</div>
    </div>
  )
}
