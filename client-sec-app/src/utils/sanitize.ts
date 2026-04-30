import DOMPurify from 'dompurify'

export function sanitizeText(input: unknown): string {
  if (typeof input !== 'string') {
    return ''
  }

  return input.trim().replace(/[<>]/g, '')
}

export function sanitizeHTML(input: unknown): string {
  if (typeof input !== 'string') {
    return ''
  }

  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: [],
  })
}

export function sanitizeURL(input: unknown): string {
  if (typeof input !== 'string') {
    return ''
  }

  const lower = input.trim().toLowerCase()
  const dangerousPrefixes = ['javascript:', 'data:', 'vbscript:']

  if (dangerousPrefixes.some((prefix) => lower.startsWith(prefix))) {
    return ''
  }

  return input.trim()
}
