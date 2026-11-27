import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Password-protects the internal SEO dashboard with HTTP Basic Auth.
// Username: anything. Password: DASHBOARD_PASSWORD env var.
export function proxy(request: NextRequest) {
  const password = process.env.DASHBOARD_PASSWORD
  if (!password) {
    return new NextResponse('Dashboard disabled: set DASHBOARD_PASSWORD in Vercel.', { status: 503 })
  }

  const auth = request.headers.get('authorization') ?? ''
  if (auth.startsWith('Basic ')) {
    const decoded = atob(auth.slice(6))
    if (decoded.slice(decoded.indexOf(':') + 1) === password) return NextResponse.next()
  }

  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="MPLDS Dashboard"' },
  })
}

export const config = {
  matcher: ['/dashboard/:path*'],
}
