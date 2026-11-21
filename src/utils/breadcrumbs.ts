/** BreadcrumbList JSON-LD built from the same items as the visible breadcrumb. */

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function buildBreadcrumbList(
  items: BreadcrumbItem[] | undefined,
  canonical: string,
  siteUrl: string,
): Record<string, unknown> | undefined {
  if (!items || items.length === 0) return undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      item: item.href
        ? `${siteUrl}${item.href.startsWith('/') ? item.href : `/${item.href}`}`
        : canonical,
    })),
  };
}
