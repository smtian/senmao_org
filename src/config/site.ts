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
  locationTimezone: string;
  heroSummary: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  domains: string[];
  emailPlaceholder: string;
  profiles: {
    orcid?: string;
    scholar?: string;
    github?: string;
    email?: string;
  };
  calendarBookingUrl: string;
  calendarMeetings: Array<{ title: string; duration: string; description: string }>;
  cv: {
    pdfPath: string;
    lastUpdated: string;
  };
  nav: NavItem[];
  isSampleProfile: boolean;
}

export const siteConfig: SiteConfig = {
  siteUrl: 'https://senmao.org',
  authorName: 'Senmao Tian',
  shortName: 'Senmao Tian',
  role: '[身份 / 职称占位 · Computational Biologist]',
  affiliation: '[所属机构 / 实验室占位]',
  locationTimezone: '[UTC+X · 待填写主时区]',
  heroSummary:
    '以克制而精密的计算视角解读复杂生命系统——聚焦宏基因组学、微生物生态学、蛋白质家族演化与开源生物信息学工具。',
  aboutHeading: '在微观生命网络中寻找清晰的计算秩序',
  aboutParagraphs: [
    '[个人简介占位] 保留了头像中半透明菌丝分支与微弱琥珀孢子的生命感，收敛于纯净的 Space Black 中性黑底之上。我的研究围绕未培养微生物群落、宏基因组重构与跨物种蛋白质家族演化展开，并持续构建开源、轻量的科研 Web 工具。',
    '本站点作为长期个人学术主页，集中收录研究项目、论文目录（规划支持 Zotero / BibTeX 导入）、学术博客、独立部署的科研工具（Lab）及日程预约入口。',
  ],
  domains: [
    'Metagenomics',
    'Microbial Ecology',
    'Computational Biology',
    'Protein Families',
    'Bioinformatics',
  ],
  emailPlaceholder: '[email@institution.example]',
  profiles: {
    orcid: undefined,
    scholar: undefined,
    github: 'https://github.com/smtian',
    email: undefined,
  },
  calendarBookingUrl: 'https://calendar.google.com/calendar/appointments/schedules/SAMPLE_PLACEHOLDER?gv=true',
  calendarMeetings: [
    {
      title: '学术合作与项目交流',
      duration: '30 min',
      description: '讨论潜在合作课题、数据共享或跨学科研究思路。',
    },
    {
      title: '工具支持与技术讨论',
      duration: '20 min',
      description: '关于 Lab 开源工具、方法细节或论文复现的技术沟通。',
    },
    {
      title: '学生 / 博后交流',
      duration: '20 min',
      description: '提前附上简要背景与感兴趣的研究方向即可。',
    },
  ],
  cv: {
    pdfPath: '/cv/cv.pdf',
    lastUpdated: '待上传 v1',
  },
  nav: [
    { label: 'About', href: '/#about' },
    { label: 'Research', href: '/research' },
    { label: 'Publications', href: '/publications' },
    { label: 'Blog', href: '/blog' },
    { label: 'Lab', href: '/lab' },
    { label: 'CV', href: '/cv' },
    { label: 'Contact', href: '/contact' },
  ],
  isSampleProfile: true,
};
