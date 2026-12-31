/** Links that leave the site open in a new tab, so the arcade stays open behind them. Links that already say where to open are left alone. */
export function openOutside(html: string, host: string) {
  return html.replace(/<a\b[^>]*>/g, (tag) => {
    const url = tag.match(/\shref="(https?:\/\/[^"]+)"/)?.[1];
    if (!url || /\starget=/.test(tag) || new URL(url.replaceAll('&amp;', '&')).host === host) return tag;
    return tag.replace('<a', `<a target="_blank"${/\srel=/.test(tag) ? '' : ' rel="noopener"'}`);
  });
}
