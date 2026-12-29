import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseConfig } from './config'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const { url, publishableKey } = getSupabaseConfig()
  const supabase = createServerClient(
    url,
    publishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value)
          )
        },
      },
    }
  )

  // IMPORTANT: Do not run code between createServerClient and
  // supabase.auth.getClaims(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.
  const { data } = await supabase.auth.getClaims()
  const user = data?.claims

  const pathname = request.nextUrl.pathname

  const protectedPrefixes = ['/dashboard', '/sales', '/products', '/inventory', '/transactions', '/reports', '/settings', '/onboarding']
  const isProtectedRoute = protectedPrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))

  // Protect app routes from unauthenticated users.
  if (!user && isProtectedRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('next', pathname)
    return NextResponse.redirect(url)
  }

  // Allow authenticated users to access login/register so they can recover from
  // stale sessions (e.g. deleted user/store) by signing in again. The dashboard
  // route remains protected and will route to onboarding when needed.

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  return supabaseResponse
}

