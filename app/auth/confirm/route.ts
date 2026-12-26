import { type EmailOtpType } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { type NextRequest } from 'next/server'

import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin, host } = new URL(request.url)
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const code = searchParams.get('code')

  // Keep "next" only when it points to this site (new URL works on Node 20+ too)
  let next = '/'
  try {
    const target = new URL(searchParams.get('next') ?? '/', origin)
    if (
      ['http:', 'https:'].includes(target.protocol) &&
      target.host === host &&
      !target.pathname.startsWith('//')
    ) {
      next = `${target.pathname}${target.search}${target.hash}`
    }
  } catch {
    next = '/'
  }

  const supabase = await createClient()

  // PKCE / code-exchange flow (email confirmation, password recovery, OAuth).
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      redirect(next)
    }
  }

  // Token-hash flow (email templates using {{ .TokenHash }}).
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    })
    if (!error) {
      redirect(next)
    }
  }

  redirect('/auth/auth-code-error')
}
