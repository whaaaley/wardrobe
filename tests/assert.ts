// Stands for node:assert/strict in the browser, where the promises of cosplay run. It compares plain data, and the order of keys doesn't count.
const sorted = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(sorted)
  if (typeof value !== 'object' || value === null) return value === undefined ? 'undefined' : value
  return Object.fromEntries(Object.entries(value).toSorted(([a], [b]) => a < b ? -1 : 1).map(([key, one]) => [key, sorted(one)]))
}
const shown = (value: unknown): string => JSON.stringify(sorted(value), null, 1)

const equal = (got: unknown, want: unknown): void => {
  if (shown(got) !== shown(want)) throw new Error(`got ${shown(got)}\nwant ${shown(want)}`)
}
const rejects = async (promise: Promise<unknown>): Promise<void> => {
  const came = await promise.then(() => 'an answer', () => null)
  if (came !== null) throw new Error('it gave an answer and didn’t throw')
}

export default { equal, deepEqual: equal, rejects }
