function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value)
    && value.every((item: unknown) => typeof item === 'string')
}

export function toStringArray(value: unknown): string[] {
  let parsed: unknown = value

  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value) as unknown
    }
    catch {
      throw new TypeError('Expected a JSON-encoded string array.')
    }
  }

  if (!isStringArray(parsed)) {
    throw new TypeError('Expected a JSON-encoded string array.')
  }

  return parsed
}
