export function displayWatchlistTitle(entry) {
  return typeof entry === 'string' ? entry : entry?.title || ''
}
