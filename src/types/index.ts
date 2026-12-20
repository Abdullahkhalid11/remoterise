export type Role = 'super_admin' | 'contributor'
export type JobStatus = 'draft' | 'pending' | 'published' | 'rejected' | 'expired'
export type PakistanStatus = 'confirmed_open' | 'confirm_on_platform' | 'not_open'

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

export const CATEGORIES = ['AI Training', 'AI/ML', 'Software Engineering', 'Data Science', 'Coding', 'Generalist', 'Medical', 'Other']
export const JOB_TYPES = ['Contract', 'Part-time', 'Full-time', 'Freelance project', 'Task-based']
export const LEVELS = ['Entry', 'Mid', 'Senior', 'Expert', 'Any']
export const PAKISTAN_LABEL: Record<PakistanStatus, string> = {
  confirmed_open: 'Open to Pakistan (platform confirmed)',
  confirm_on_platform: 'Platform confirms your country',
  not_open: 'Not open to Pakistan',
}
