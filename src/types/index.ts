export type Role = 'super_admin' | 'contributor'
export type JobStatus = 'draft' | 'pending' | 'published' | 'rejected' | 'expired'
export type PakistanStatus = 'confirmed_open' | 'not_stated'

export interface User { id: string; name: string; email: string; role: Role }

export interface Job {
  id: string
  title: string
  platform: string
  companyName?: string
  category: string
  description: string
  skills: string[]
  jobType: string
  experienceLevel?: string
  remoteLocation: string
  eligibleCountries: string[]
  pakistanStatus: PakistanStatus
  compMin?: number
  compMax?: number
  currency?: string
  unit?: 'hourly' | 'monthly' | 'annual' | 'project'
  applicationUrl: string
  deadline?: string
  additionalInstructions?: string
  status: JobStatus
  submittedBy: string
  submittedByName: string
  approvedBy?: string
  rejectionReason?: string
  createdAt: string
  publishedAt?: string
  lastVerifiedAt?: string
  isDemo?: boolean
}

export const CATEGORIES = ['AI & Machine Learning', 'Engineering', 'Science', 'Management & Finance', 'Social Science', 'Other']
export const JOB_TYPES = ['Hourly contract', 'Freelance project', 'Task-based', 'Full-time']
export const LEVELS = ['Entry', 'Mid', 'Senior', 'Expert', 'Any']

// Used only by the admin job form. Not shown to visitors.
export const PAKISTAN_LABEL: Record<PakistanStatus, string> = {
  confirmed_open: 'Open to Pakistan (platform confirmed)',
  not_stated: 'Global, Pakistan not excluded',
}