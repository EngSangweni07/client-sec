import DOMPurify from 'dompurify'

type CookieDescriptor = PropertyDescriptor & {
  get: () => string
  set: (value: string) => void
}

function sendSecurityEvent(event: string, details?: unknown): void {
  const payload = {
    event,
    details,
    timestamp: new Date().toISOString(),
  }

  fetch('http://localhost:4000/api/security/log', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  }).catch(() => {
    // Avoid blocking the UI when logging endpoint is unavailable.
  })
}

export function monitorCookieAccess(): void {
  const descriptor = Object.getOwnPropertyDescriptor(
    Document.prototype,
    'cookie',
  ) as CookieDescriptor | undefined

  if (!descriptor?.get || !descriptor?.set) {
    return
  }

  Object.defineProperty(document, 'cookie', {
    get() {
      sendSecurityEvent('cookie_access')
      return descriptor.get.call(document)
    },
    set(value: string) {
      sendSecurityEvent('cookie_write', { valuePreview: value.slice(0, 64) })
      return descriptor.set.call(document, value)
    },
  })
}

export function monitorLocalStorage(): void {
  const originalGetItem = Storage.prototype.getItem
  const originalSetItem = Storage.prototype.setItem

  Storage.prototype.getItem = function monitoredGetItem(key: string): string | null {
    sendSecurityEvent('local_storage_get', { key })
    return originalGetItem.call(this, key)
  }

  Storage.prototype.setItem = function monitoredSetItem(
    key: string,
    value: string,
  ): void {
    sendSecurityEvent('local_storage_set', { key, preview: value.slice(0, 64) })
    originalSetItem.call(this, key, value)
  }
}

export function monitorDangerousFunctions(): void {
  const originalEval = Reflect.get(window, 'eval') as (code: string) => unknown

  Object.defineProperty(window, 'eval', {
    value: function blockedEval(): never {
      sendSecurityEvent('blocked_eval')
      throw new Error('eval() is blocked for security')
    },
    configurable: false,
    writable: false,
  })

  const innerHTML = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML')
  const setter = innerHTML?.set
  if (setter) {
    Object.defineProperty(Element.prototype, 'innerHTML', {
      set(html: string) {
        if (typeof html === 'string' && html.toLowerCase().includes('<script')) {
          sendSecurityEvent('script_tag_in_inner_html')
        }
        setter.call(this, html)
      },
    })
  }

  Object.freeze(originalEval)
}

export function enableTrustedTypes(): void {
  const trustedTypesHost = window as Window & {
    trustedTypes?: {
      createPolicy: (name: string, options: { createHTML: (html: string) => string }) => unknown
    }
    trustedTypesPolicy?: unknown
  }

  if (!trustedTypesHost.trustedTypes) {
    return
  }

  trustedTypesHost.trustedTypesPolicy = trustedTypesHost.trustedTypes.createPolicy(
    'default',
    {
      createHTML: (input: string) => DOMPurify.sanitize(input),
    },
  )
}

export function initSecurityMonitoring(): void {
  if (import.meta.env.PROD) {
    monitorCookieAccess()
    monitorLocalStorage()
    monitorDangerousFunctions()
    enableTrustedTypes()
    sendSecurityEvent('monitoring_enabled')
  }
}
