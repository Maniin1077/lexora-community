// ─── Role Types ─────────────────────────────────────────
export type UserRole = 'permanent_owner' | 'owner' | 'admin' | 'user'

// ─── Database Row Types ──────────────────────────────────
export interface Profile {
  id: string
  full_name: string
  email: string
  avatar_url: string | null
  bio: string | null
  role: UserRole
  linkedin_url: string | null
  college: string | null
  course: string | null
  year_of_study: string | null
  is_founding_member: boolean
  is_core_member: boolean
  is_featured: boolean
  member_title: string | null
  created_at: string
  updated_at: string
}

export interface Announcement {
  id: string
  title: string
  content: string
  is_published: boolean
  created_by: string
  created_at: string
  updated_at: string
  author?: Pick<Profile, 'full_name' | 'avatar_url'>
}

export interface Internship {
  id: string
  title: string
  organization: string
  description: string
  roles_and_responsibilities: string | null
  perks_and_benefits: string | null
  eligibility_criteria: string | null
  selection_process: string | null
  important_info: string | null
  location: string
  type: 'remote' | 'onsite' | 'hybrid'
  duration: string | null
  deadline: string | null
  apply_url: string | null
  is_active: boolean
  created_by: string
  created_at: string
  updated_at: string
}

export interface InternshipApplication {
  id: string
  internship_id: string
  applicant_name: string
  applicant_email: string
  college: string
  course: string
  year: string
  interest_note: string
  cv_url: string | null
  status: 'pending' | 'shortlisted' | 'rejected' | 'accepted'
  created_at: string
  updated_at: string
  internship?: Pick<Internship, 'title' | 'organization'>
}

export interface Magazine {
  id: string
  title: string
  issue_number: number
  description: string | null
  cover_image_url: string | null
  pdf_url: string | null
  published_date: string
  is_published: boolean
  created_by: string
  created_at: string
  updated_at: string
}

export interface ActivityLog {
  id: string
  user_id: string
  action: string
  entity_type: string | null
  entity_id: string | null
  metadata: Record<string, unknown> | null
  created_at: string
  user?: Pick<Profile, 'full_name' | 'email' | 'avatar_url'>
}

export interface SiteContent {
  id: string
  key: string
  value: string
  updated_by: string | null
  updated_at: string
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  is_read: boolean
  type: 'info' | 'success' | 'warning' | 'announcement' | 'internship' | 'magazine'
  link: string | null
  created_at: string
}

// ─── Auth Types ──────────────────────────────────────────
export interface AuthUser {
  id: string
  email: string
  profile: Profile | null
}

// ─── API Response Types ───────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
  totalPages: number
}

// ─── Form Types ──────────────────────────────────────────
export interface ContactFormData {
  name: string
  email: string
  subject: string
  message: string
}

export interface InternshipApplicationFormData {
  applicant_name: string
  applicant_email: string
  college: string
  course: string
  year: string
  interest_note: string
}
