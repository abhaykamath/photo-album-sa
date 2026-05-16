import { NextRequest, NextResponse } from 'next/server'

function expectedToken(): string {
  return Buffer.from((process.env.ADMIN_PASSWORD ?? '') + ':sa-admin').toString('base64')
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/admin/login') return NextResponse.next()

  const token = request.cookies.get('admin_token')?.value
  if (!token || token !== expectedToken()) {
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: '/admin/:path*',
}
