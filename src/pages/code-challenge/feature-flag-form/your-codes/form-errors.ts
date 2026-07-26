export function firstFieldError(
  errors: ReadonlyArray<unknown>,
): string | undefined {
  const [issue] = errors
  if (issue === undefined || issue === null) return undefined
  if (typeof issue === 'string') return issue
  if (typeof issue === 'object' && 'message' in issue) {
    return String((issue as { message: unknown }).message)
  }
  return String(issue)
}

export function shouldShowFieldError(meta: {
  isTouched: boolean
  errors: ReadonlyArray<unknown>
}): boolean {
  return meta.isTouched && meta.errors.length > 0
}
