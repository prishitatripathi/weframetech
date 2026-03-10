import { toast as sonnerToast } from 'sonner'

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface ToastOptions {
  description?: string
  duration?: number
}

function showToast(type: ToastType, message: string, options?: ToastOptions) {
  const { description, duration = 3000 } = options || {}

  switch (type) {
    case 'success':
      return sonnerToast.success(message, { description, duration })
    case 'error':
      return sonnerToast.error(message, { description, duration })
    case 'warning':
      return sonnerToast.warning(message, { description, duration })
    default:
      return sonnerToast(message, { description, duration })
  }
}

export const toast = {
  success: (message: string, options?: ToastOptions) => showToast('success', message, options),
  error: (message: string, options?: ToastOptions) => showToast('error', message, options),
  info: (message: string, options?: ToastOptions) => showToast('info', message, options),
  warning: (message: string, options?: ToastOptions) => showToast('warning', message, options),
}
