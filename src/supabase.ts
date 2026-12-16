import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { ApplicationStore } from './applications'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const client = url && key ? createClient(url, key) : null

export function createUserStore(db: SupabaseClient, userId: string): ApplicationStore {
  // Keep ownership out of form fields. Database policies enforce access on the server.
  return {
    async list() {
      const { data, error } = await db.from('applications').select('*')
        .eq('user_id', userId).order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
    async save(input, id) {
      const query = id === undefined
        ? db.from('applications').insert({ ...input, user_id: userId })
        : db.from('applications').update(input).eq('id', id).eq('user_id', userId)
      const { data, error } = await query.select().single()
      if (error) throw error
      return data
    },
    async remove(id) {
      const { error } = await db.from('applications').delete()
        .eq('id', id).eq('user_id', userId).select('id').single()
      if (error) throw error
    },
  }
}
