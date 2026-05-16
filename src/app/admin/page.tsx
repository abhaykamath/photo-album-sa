import { getAdminClient } from '@/lib/admin-supabase'
import { getPublicUrl } from '@/lib/supabase'
import { Photo } from '@/lib/types'
import PhotoAdminGrid from '@/components/admin/PhotoAdminGrid'

async function fetchAllPhotos(): Promise<Photo[]> {
  const supabase = getAdminClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .order('sort_order', { ascending: true })

  if (error) throw error
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((p: any) => ({ ...p, public_url: getPublicUrl(p.storage_path) }))
}

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const photos = await fetchAllPhotos()

  return (
    <main className="p-6 max-w-screen-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-800">
          Photos <span className="text-gray-400 font-normal text-base ml-1">({photos.length} total)</span>
        </h2>
        <p className="text-sm text-gray-400 mt-0.5">
          Edit metadata, replace files, or delete photos. Changes invalidate the site cache immediately.
        </p>
      </div>

      <PhotoAdminGrid photos={photos} />
    </main>
  )
}
