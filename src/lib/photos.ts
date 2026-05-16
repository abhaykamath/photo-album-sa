import { unstable_cache } from 'next/cache'
import { getSupabaseClient, getPublicUrl } from './supabase'
import { Photo, MonthGroup } from './types'

function client() {
  const c = getSupabaseClient()
  if (!c) throw new Error('Supabase not configured')
  return c
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function withUrl(p: any): Photo {
  return { ...p, public_url: getPublicUrl(p.storage_path as string) } as Photo
}

// Raw fetchers — not exported, only used through the cached wrappers below

async function _getAllPhotos(): Promise<Photo[]> {
  const { data, error } = await client()
    .from('photos')
    .select('*')
    .order('year', { ascending: true })
    .order('month', { ascending: true })
    .order('sort_order', { ascending: true })

  if (error) throw error
  return (data ?? []).map(withUrl)
}

async function _getPhotosByMonth(year: number, month: number): Promise<Photo[]> {
  const { data, error } = await client()
    .from('photos')
    .select('*')
    .eq('year', year)
    .eq('month', month)
    .order('sort_order', { ascending: true })

  if (error) throw error
  return (data ?? []).map(withUrl)
}

async function _getMonthGroups(): Promise<MonthGroup[]> {
  const photos = await _getAllPhotos()
  const map = new Map<string, Photo[]>()

  for (const photo of photos) {
    const key = `${photo.year}-${photo.month}`
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(photo)
  }

  const groups: MonthGroup[] = []
  for (const [key, monthPhotos] of map) {
    const [year, month] = key.split('-').map(Number)
    groups.push({
      year,
      month,
      photos: monthPhotos,
      cover_photo: monthPhotos.find((p) => p.is_favorite) ?? monthPhotos[0],
    })
  }

  return groups.sort((a, b) => a.year - b.year || a.month - b.month)
}

// Cached exports — 1 hour TTL, tagged so they can be invalidated together

export const getAllPhotos = unstable_cache(
  _getAllPhotos,
  ['all-photos'],
  { revalidate: 3600, tags: ['photos'] },
)

export const getPhotosByMonth = unstable_cache(
  _getPhotosByMonth,
  ['photos-by-month'],
  { revalidate: 3600, tags: ['photos'] },
)

export const getMonthGroups = unstable_cache(
  _getMonthGroups,
  ['month-groups'],
  { revalidate: 3600, tags: ['photos'] },
)
