import { logoutAction } from '@/actions/auth'
import { authStyles } from '../styles'

type LogoutButtonProps = {
  className?: string
  label?: string
}

export function LogoutButton({ className, label = 'Log out' }: LogoutButtonProps) {
  return (
    <form action={logoutAction}>
      <button type="submit" className={className ?? authStyles.secondaryButton}>
        {label}
      </button>
    </form>
  )
}
