import { siteConfig } from '../config/site';
import type { CollectionEntry } from 'astro:content';

const personId = siteConfig.siteUrl + '/#person';

export function buildPersonJsonLd(): Record<string, unknown> {
  const sameAs = [
    siteConfig.profiles.orcid,
    siteConfig.profiles.scholar,
    siteConfig.profiles.github,
  ].filter((v): v is string => Boolean(v));

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId,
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
    author: pub.authors.map((a) => ({ '@type': 'Person', name: a.name, '@id': a.isSelf ? personId : undefined })),
    datePublished: pub.month
      ? `${pub.year}-${String(pub.month).padStart(2, '0')}`
      : String(pub.year),
    isPartOf: {
      '@type': pub.type === 'journal' ? 'Periodical' : 'CreativeWork',
      name: pub.venue,
    },
    identifier: pub.doi ? `https://doi.org/${pub.doi}` : undefined,
    url: pub.url ?? pageUrl,
    isAccessibleForFree: pub.openAccess || undefined,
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
      '@id': personId,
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

const LAB_CATEGORY_SCHEMA_MAP: Record<CollectionEntry<'lab'>['data']['category'], string> = {
  Website: 'WebApplication',
  'Scientific Software': 'ScientificApplication',
  Utility: 'UtilitiesApplication',
  Experiment: 'DeveloperApplication',
};

export function buildSoftwareApplicationJsonLd(
  tool: CollectionEntry<'lab'>['data'],
  pageUrl: string
): Record<string, unknown> {
  const keywords = [...tool.domains, ...tool.tags, ...tool.stack];
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.title,
    description: tool.tagline,
    applicationCategory: LAB_CATEGORY_SCHEMA_MAP[tool.category],
    softwareVersion: tool.version,
    license: tool.license,
    url: tool.launchUrl ?? pageUrl,
    hasPart: tool.repoUrl ? {
      '@type': 'SoftwareSourceCode',
      name: tool.title,
      codeRepository: tool.repoUrl,
    } : undefined,
    sameAs: tool.launchUrl ? pageUrl : undefined,
    author: {
      '@type': 'Person',
      '@id': personId,
      name: siteConfig.authorName,
      url: siteConfig.siteUrl,
    },
    dateModified: tool.lastUpdated ? tool.lastUpdated.toISOString() : undefined,
    keywords: keywords.length > 0 ? keywords.join(', ') : undefined,
  };
}
