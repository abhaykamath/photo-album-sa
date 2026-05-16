'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidateTag } from 'next/cache'
import { getAdminClient } from '@/lib/admin-supabase'

function expectedToken(): string {
  return Buffer.from((process.env.ADMIN_PASSWORD ?? '') + ':sa-admin').toString('base64')
}

async function requireAdmin() {
  const cookieStore = await cookies()
  const token = cookieStore.get('admin_token')?.value
  if (!token || token !== expectedToken()) throw new Error('Unauthorized')
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function loginAction(
  prevState: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const password = formData.get('password') as string
  if (password !== process.env.ADMIN_PASSWORD) {
    return { error: 'Wrong password. Try again.' }
  }
  const cookieStore = await cookies()
  cookieStore.set('admin_token', expectedToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })
  redirect('/admin')
}

export async function logout() {
  const cookieStore = await cookies()
  cookieStore.delete('admin_token')
  redirect('/admin/login')
}

// ── Upload new photo ──────────────────────────────────────────────────────────

export async function uploadPhoto(
  formData: FormData,
): Promise<{ error?: string; success?: boolean }> {
  await requireAdmin()
  const supabase = getAdminClient()

  const file = formData.get('file') as File
  if (!file || file.size === 0) return { error: 'No file selected.' }

  const year = Number(formData.get('year'))
  const month = Number(formData.get('month'))
  const note = (formData.get('note') as string) || null
  const caption = (formData.get('caption') as string) || null
  const takenAtRaw = (formData.get('taken_at') as string) || null
  const location = (formData.get('location') as string) || null
  const isFavorite = formData.get('is_favorite') === 'on'
  const sortOrder = Number(formData.get('sort_order') || 0)

  const ext = file.name.split('.').pop()
  const storagePath = `${year}/${String(month).padStart(2, '0')}/${Date.now()}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('photos')
    .upload(storagePath, file, { contentType: file.type })
  if (uploadError) return { error: uploadError.message }

  const { error: dbError } = await supabase.from('photos').insert({
    storage_path: storagePath,
    month,
    year,
    note,
    caption,
    taken_at: takenAtRaw ? new Date(takenAtRaw).toISOString() : null,
    location,
    is_favorite: isFavorite,
    sort_order: sortOrder,
  })
  if (dbError) {
    await supabase.storage.from('photos').remove([storagePath])
    return { error: dbError.message }
  }

  revalidateTag('photos', 'max')
  return { success: true }
}

// ── Replace photo file ────────────────────────────────────────────────────────

export async function replacePhoto(
  id: string,
  oldPath: string,
  formData: FormData,
): Promise<{ error?: string; success?: boolean }> {
  await requireAdmin()
  const supabase = getAdminClient()

  const file = formData.get('file') as File
  if (!file || file.size === 0) return { error: 'No file selected.' }

  const year = Number(formData.get('year'))
  const month = Number(formData.get('month'))

  const ext = file.name.split('.').pop()
  const newPath = `${year}/${String(month).padStart(2, '0')}/${Date.now()}_replaced.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('photos')
    .upload(newPath, file, { contentType: file.type })
  if (uploadError) return { error: uploadError.message }

  const { error: dbError } = await supabase
    .from('photos')
    .update({ storage_path: newPath })
    .eq('id', id)
  if (dbError) {
    await supabase.storage.from('photos').remove([newPath])
    return { error: dbError.message }
  }

  // Best-effort delete of old file (don't fail if it's already gone)
  await supabase.storage.from('photos').remove([oldPath])

  revalidateTag('photos', 'max')
  return { success: true }
}

// ── Update metadata ───────────────────────────────────────────────────────────

export interface MetadataFields {
  note?: string | null
  caption?: string | null
  taken_at?: string | null
  location?: string | null
  is_favorite?: boolean
  sort_order?: number
  month?: number
  year?: number
}

export async function updateMetadata(
  id: string,
  fields: MetadataFields,
): Promise<{ error?: string; success?: boolean }> {
  await requireAdmin()
  const supabase = getAdminClient()

  const { error } = await supabase.from('photos').update(fields).eq('id', id)
  if (error) return { error: error.message }

  revalidateTag('photos', 'max')
  return { success: true }
}

// ── Delete photo ──────────────────────────────────────────────────────────────

export async function deletePhoto(
  id: string,
  storagePath: string,
): Promise<{ error?: string; success?: boolean }> {
  await requireAdmin()
  const supabase = getAdminClient()

  const { error: dbError } = await supabase.from('photos').delete().eq('id', id)
  if (dbError) return { error: dbError.message }

  await supabase.storage.from('photos').remove([storagePath])

  revalidateTag('photos', 'max')
  return { success: true }
}
