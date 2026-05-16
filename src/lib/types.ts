export interface Photo {
  id: string
  storage_path: string
  public_url: string
  month: number
  year: number
  caption: string | null
  note: string | null
  taken_at: string | null   // ISO datetime string
  location: string | null
  is_favorite: boolean
  sort_order: number
  created_at: string
}

export interface MonthGroup {
  year: number
  month: number
  photos: Photo[]
  cover_photo: Photo
}

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export const MONTH_VIBES: Record<number, string> = {
  1:  '🌨️ survived winter together',
  2:  '💘 valentines & all that cheesy stuff',
  3:  '🌸 spring chaos begins',
  4:  '☀️ golden hour era',
  5:  '🍦 ice cream & bad decisions',
  6:  '🏖️ summer mode: activated',
  7:  '🎆 loud nights, loud laughs',
  8:  '🌻 peak chaos energy',
  9:  '🍂 cozy szn incoming',
  10: '🎃 spooky but make it cute',
  11: '🧣 blanket burrito phase',
  12: '🎄 festive & unhinged',
}
