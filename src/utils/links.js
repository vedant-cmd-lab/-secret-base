/**
 * External links and PDFs open in a new tab without leaking the opener; mailto: stays in place.
 * A same-site .pdf also gets a download attribute so it saves under its own file name in one click.
 */
export function linkProps(href) {
  if (/\.pdf$/i.test(href) && href.startsWith('/')) {
    return { href, download: href.split('/').pop(), target: '_blank', rel: 'noopener noreferrer' }
  }
  return href.startsWith('http') ? { href, target: '_blank', rel: 'noopener noreferrer' } : { href }
}
