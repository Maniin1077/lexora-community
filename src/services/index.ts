import { supabase } from '@/lib/supabase'
import type { Announcement, Internship, Magazine, Profile, InternshipApplication, SiteContent, ActivityLog } from '@/types'

const PAGE_SIZE = 10

// ─── Announcements ────────────────────────────────────────
export const announcementsService = {
  async getPublished(page = 1) {
    const from = (page - 1) * PAGE_SIZE
    const to = from + PAGE_SIZE - 1
    const { data, error, count } = await supabase
      .from('announcements')
      .select('*', { count: 'exact' })
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .range(from, to)
    return { data: data as Announcement[] | null, error, count }
  },

  async getAll() {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })
    return { data: data as Announcement[] | null, error }
  },

  async getLatest(limit = 3) {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(limit)
    return { data: data as Announcement[] | null, error }
  },

  async create(payload: Omit<Announcement, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase.from('announcements').insert(payload).select().single()
    return { data: data as Announcement | null, error }
  },

  async update(id: string, payload: Partial<Announcement>) {
    const { data, error } = await supabase.from('announcements').update(payload).eq('id', id).select().single()
    return { data: data as Announcement | null, error }
  },

  async delete(id: string) {
    const { error } = await supabase.from('announcements').delete().eq('id', id)
    return { error }
  },
}

// ─── Internships ─────────────────────────────────────────
export const internshipsService = {
  async getActive() {
    const { data, error } = await supabase
      .from('internships')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
    return { data: data as Internship[] | null, error }
  },

  async getAll() {
    const { data, error } = await supabase
      .from('internships')
      .select('*')
      .order('created_at', { ascending: false })
    return { data: data as Internship[] | null, error }
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('internships')
      .select('*')
      .eq('id', id)
      .single()
    return { data: data as Internship | null, error }
  },

  async create(payload: Omit<Internship, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase.from('internships').insert(payload).select().single()
    return { data: data as Internship | null, error }
  },

  async update(id: string, payload: Partial<Internship>) {
    const { data, error } = await supabase.from('internships').update(payload).eq('id', id).select().single()
    return { data: data as Internship | null, error }
  },

  async delete(id: string) {
    const { error } = await supabase.from('internships').delete().eq('id', id)
    return { error }
  },
}

// ─── Applications ────────────────────────────────────────
export const applicationsService = {
  async submit(payload: Omit<InternshipApplication, 'id' | 'created_at' | 'updated_at' | 'status'>) {
    const { data, error } = await supabase
      .from('internship_applications')
      .insert({ ...payload, status: 'pending' })
      .select()
      .single()
    return { data: data as InternshipApplication | null, error }
  },

  async getAll() {
    const { data, error } = await supabase
      .from('internship_applications')
      .select('*, internship:internships(title, organization)')
      .order('created_at', { ascending: false })
    return { data: data as InternshipApplication[] | null, error }
  },

  async updateStatus(id: string, status: InternshipApplication['status']) {
    const { data, error } = await supabase
      .from('internship_applications')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    return { data: data as InternshipApplication | null, error }
  },
}

// ─── Magazines ───────────────────────────────────────────
export const magazinesService = {
  async getPublished() {
    const { data, error } = await supabase
      .from('magazines')
      .select('*')
      .eq('is_published', true)
      .order('issue_number', { ascending: false })
    return { data: data as Magazine[] | null, error }
  },

  async getAll() {
    const { data, error } = await supabase
      .from('magazines')
      .select('*')
      .order('issue_number', { ascending: false })
    return { data: data as Magazine[] | null, error }
  },

  async create(payload: Omit<Magazine, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase.from('magazines').insert(payload).select().single()
    return { data: data as Magazine | null, error }
  },

  async update(id: string, payload: Partial<Magazine>) {
    const { data, error } = await supabase.from('magazines').update(payload).eq('id', id).select().single()
    return { data: data as Magazine | null, error }
  },

  async delete(id: string) {
    const { error } = await supabase.from('magazines').delete().eq('id', id)
    return { error }
  },
}

// ─── Members / Profiles ───────────────────────────────────
export const membersService = {
  async getFeatured() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('is_featured', true)
      .order('created_at', { ascending: true })
    return { data: data as Profile[] | null, error }
  },

  async getFoundingMembers() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('is_founding_member', true)
      .order('created_at', { ascending: true })
    return { data: data as Profile[] | null, error }
  },

  async getCoreMembers() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('is_core_member', true)
      .order('created_at', { ascending: true })
    return { data: data as Profile[] | null, error }
  },

  async getAll() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .neq('role', 'permanent_owner')
      .order('created_at', { ascending: true })
    return { data: data as Profile[] | null, error }
  },

  async updateProfile(id: string, payload: Partial<Profile>) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    return { data: data as Profile | null, error }
  },

  async updateRole(id: string, role: string) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ role, updated_at: new Date().toISOString() })
      .eq('id', id)
      .neq('role', 'permanent_owner') // extra safety: never touch permanent owner
      .select()
      .single()
    return { data: data as Profile | null, error }
  },
}

// ─── Site Content ─────────────────────────────────────────
export const siteContentService = {
  async getAll() {
    const { data, error } = await supabase.from('site_content').select('*')
    return { data: data as SiteContent[] | null, error }
  },

  async getByKey(key: string) {
    const { data, error } = await supabase
      .from('site_content')
      .select('*')
      .eq('key', key)
      .single()
    return { data: data as SiteContent | null, error }
  },

  async upsert(key: string, value: string, updatedBy: string) {
    const { data, error } = await supabase
      .from('site_content')
      .upsert({ key, value, updated_by: updatedBy, updated_at: new Date().toISOString() }, { onConflict: 'key' })
      .select()
      .single()
    return { data: data as SiteContent | null, error }
  },
}

// ─── Activity Logs ────────────────────────────────────────
export const logsService = {
  async getAll(limit = 100) {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*, user:profiles(full_name, email, avatar_url)')
      .order('created_at', { ascending: false })
      .limit(limit)
    return { data: data as ActivityLog[] | null, error }
  },

  async log(payload: { user_id: string; action: string; entity_type?: string; entity_id?: string; metadata?: Record<string, unknown> }) {
    const { error } = await supabase.from('activity_logs').insert(payload)
    return { error }
  },
}
