import fs from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';

export interface CvEducation {
  period: string;
  degree: string;
  institution: string;
  location?: string;
  notes?: string;
}

export interface CvExperience {
  currentResearch?: boolean;
  period: string;
  role: string;
  organization: string;
  location?: string;
  highlights?: string[];
}

export interface CvGrant {
  year: string;
  title: string;
  funder: string;
  note?: string;
}

export interface CvTeaching {
  period: string;
  course: string;
  role: string;
  institution: string;
}

export interface CvService {
  role: string;
  venue: string;
  period: string;
}

interface CvEntry {
  period: string;
  title: string;
  description: string;
}

export interface CvData {
  projects: CvEntry[];
  awards: CvEntry[];
  volunteering: CvEntry[];
  isSampleFixture: boolean;
  lastUpdated: string;
  summary: string;
  education: CvEducation[];
  experience: CvExperience[];
  grants: CvGrant[];
  teaching: CvTeaching[];
  service: CvService[];
}

export function loadCvData(): CvData {
  const cvPath = path.join(process.cwd(), 'src', 'data', 'cv.yaml');
  const raw = fs.readFileSync(cvPath, 'utf8');
  const parsed = load(raw) as Partial<CvData> | null;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Failed to parse src/data/cv.yaml');
  }
  return {
    isSampleFixture: parsed.isSampleFixture === true,
    lastUpdated: parsed.lastUpdated ?? '',
    summary: parsed.summary ?? '',
    education: Array.isArray(parsed.education) ? parsed.education : [],
    experience: Array.isArray(parsed.experience) ? parsed.experience : [],
    projects: Array.isArray(parsed.projects) ? parsed.projects : [],
    awards: Array.isArray(parsed.awards) ? parsed.awards : [],
    volunteering: Array.isArray(parsed.volunteering) ? parsed.volunteering : [],
    grants: Array.isArray(parsed.grants) ? parsed.grants : [],
    teaching: Array.isArray(parsed.teaching) ? parsed.teaching : [],
    service: Array.isArray(parsed.service) ? parsed.service : [],
  };
}
