const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

export function freezePrototype(): void {
  if (!Object.isFrozen(Object.prototype)) {
    Object.freeze(Object.prototype)
  }

  const proto = Object.getPrototypeOf(Object.prototype)
  if (proto && !Object.isFrozen(proto)) {
    Object.freeze(proto)
  }
}

export function safeMerge<T extends Record<string, unknown>>(
  target: T,
  source: Record<string, unknown>,
): T {
  for (const [key, value] of Object.entries(source)) {
    if (FORBIDDEN_KEYS.has(key)) {
      throw new Error(`Forbidden key: ${key}`)
    }

    target[key as keyof T] = value as T[keyof T]
  }

  return target
}

export function createSafeMap<K, V>(): Map<K, V> {
  return new Map<K, V>()
}
