import { siteConfig } from '../config/site';

export function buildPersonJsonLd(): Record<string, unknown> {
  const sameAs = [
    siteConfig.profiles.orcid,
    siteConfig.profiles.scholar,
    siteConfig.profiles.github,
  ].filter((v): v is string => Boolean(v));

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: siteConfig.authorName,
    url: siteConfig.siteUrl,
    jobTitle: siteConfig.isSampleProfile ? undefined : siteConfig.role,
    affiliation: siteConfig.isSampleProfile
      ? undefined
      : {
          '@type': 'Organization',
          name: siteConfig.affiliation,
        },
    knowsAbout: siteConfig.domains,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; url: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
