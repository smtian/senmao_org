export interface NavItem {
  label: string;
  href: string;
}

export interface SiteConfig {
  siteUrl: string;
  authorName: string;
  shortName: string;
  role: string;
  affiliation: string;
  location: string;
  timezone: string;
  researchLocation: string;
  heroSummary: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  domains: string[];
  profiles: {
    orcid?: string;
    scholar?: string;
    github?: string;
    email: string;
  };
  calendarBookingUrl: string;
  nav: NavItem[];
  isSampleProfile: boolean;
}

export const siteConfig: SiteConfig = {
  siteUrl: 'https://senmao.org',
  authorName: 'Senmao Tian',
  shortName: 'Senmao Tian',
  role: 'PhD Student',
  affiliation: 'Big Data Biology Lab, CMR, QUT',
  location: 'Brisbane, Australia',
  timezone: 'AEST (UTC+10)',
  researchLocation: 'Translational Research Institute (TRI), Brisbane, Australia',
  heroSummary: 'I study how microbial gene diversity relates to ecological patterns across environments worldwide.',
  aboutHeading: 'From computer science to microbial ecology',
  aboutParagraphs: [
    'I am a PhD student in the Big Data Biology Lab at the Centre for Microbiome Research, Queensland University of Technology (QUT), Australia.',
    'My doctoral research contributes to the Global Microbial Gene Catalog (GMGC). I use large-scale metagenomic data to study where microbial genes occur and how their distributions vary with sequence similarity.',
    "Before joining QUT, I completed my bachelor's and master's degrees at Beijing Jiaotong University, China, where I developed a background in deep learning algorithms and software development. That experience shapes my interest in what machine learning can reveal about the ecology of microbial genes.",
    'Beyond my research, I enjoy building software, developing web applications, and exploring new ways to make computational tools more accessible and useful.',
  ],
  domains: ['Metagenomics', 'Microbial Gene Families', 'Computational Biology'],
  profiles: {
    orcid: 'https://orcid.org/0009-0001-2459-0290',
    scholar: 'https://scholar.google.com/citations?user=8SMb1wcAAAAJ&hl=en',
    github: 'https://github.com/smtian',
    email: 'tian@senmao.org',
  },
  calendarBookingUrl: 'https://calendar.app.google/MyHTuoouzAA1tsyS6',
  nav: [
    { label: 'About', href: '/#about' },
    { label: 'Research', href: '/research/' },
    { label: 'Publications', href: '/publications/' },
    { label: 'Blog', href: '/blog/' },
    { label: 'Lab', href: '/lab/' },
    { label: 'CV', href: '/cv/' },
    { label: 'Contact', href: '/contact/' },
  ],
  isSampleProfile: false,
};
