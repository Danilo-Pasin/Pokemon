/** Miniatura (~17 KB em vez de ~57 KB) para grades; so vale para imagens do TCGdex. */
export function thumbUrl(url: string | null | undefined): string | null {
  if (!url) return null
  return url.startsWith('https://assets.tcgdex.net/') ? url.replace(/\/high\.webp$/, '/low.webp') : url
}
