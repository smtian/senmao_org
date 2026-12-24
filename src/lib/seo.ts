import { siteConfig } from '../config/site';
import type { CollectionEntry } from 'astro:content';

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

export function buildScholarlyArticleJsonLd(
  pub: CollectionEntry<'publications'>['data'],
  pageUrl: string
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: pub.title,
    author: pub.authors.map((a) => ({ '@type': 'Person', name: a.name })),
    datePublished: pub.month
      ? `${pub.year}-${String(pub.month).padStart(2, '0')}`
      : String(pub.year),
    isPartOf: {
      '@type': 'Periodical',
      name: pub.venue,
    },
    identifier: pub.doi ? `https://doi.org/${pub.doi}` : undefined,
    url: pub.url ?? pageUrl,
    isAccessibleForFree: pub.openAccess,
    keywords: pub.domains.length > 0 ? pub.domains.join(', ') : undefined,
  };
}

export function buildBlogPostingJsonLd(
  post: CollectionEntry<'blog'>['data'],
  pageUrl: string
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    author: {
      '@type': 'Person',
      name: siteConfig.authorName,
      url: siteConfig.siteUrl,
    },
    datePublished: post.pubDate.toISOString(),
    dateModified: (post.updatedDate ?? post.pubDate).toISOString(),
    url: pageUrl,
    keywords: post.tags.join(', '),
    articleSection: post.category,
  };
}

export function buildSoftwareApplicationJsonLd(
  tool: CollectionEntry<'lab'>['data'],
  pageUrl: string
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.title,
    description: tool.tagline,
    applicationCategory: 'ScientificApplication',
    softwareVersion: tool.version,
    license: tool.license,
    url: tool.launchUrl,
    codeRepository: tool.repoUrl,
    sameAs: pageUrl,
    author: {
      '@type': 'Person',
      name: siteConfig.authorName,
      url: siteConfig.siteUrl,
    },
    dateModified: tool.lastUpdated.toISOString(),
  };
}
