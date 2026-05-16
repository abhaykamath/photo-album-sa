import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

const isConfigured =
  supabaseUrl.startsWith('http') && supabaseAnonKey.length > 0

// Lazy singleton — only created when env vars are real
let _client: SupabaseClient | null = null

export function getSupabaseClient(): SupabaseClient | null {
  if (!isConfigured) return null
  if (!_client) _client = createClient(supabaseUrl, supabaseAnonKey)
  return _client
}

// Convenience export used by client components (random page etc.)
export const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export function getPublicUrl(path: string): string {
  if (!isConfigured) return ''
  const client = getSupabaseClient()!
  const { data } = client.storage.from('photos').getPublicUrl(path)
  return data.publicUrl
}
