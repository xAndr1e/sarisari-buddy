export type AuthActionState = {
  status: 'idle' | 'error' | 'success'
  message?: string
  email?: string
}

export const initialAuthActionState: AuthActionState = { status: 'idle' }
