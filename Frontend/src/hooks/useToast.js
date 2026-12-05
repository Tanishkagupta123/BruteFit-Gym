import { useAppContext } from './useAppContext'

export function useToast() {
  const { toasts, pushToast, dismissToast } = useAppContext()
  return { toasts, pushToast, dismissToast }
}
