/** External links open in a new tab without leaking the opener; mailto: stays in place. */
export function linkProps(href) {
  return href.startsWith('http') ? { href, target: '_blank', rel: 'noopener noreferrer' } : { href }
}
