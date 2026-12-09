import { CalendarHeart, Info, TriangleAlert, Wrench, type LucideIcon } from 'lucide-react'
import type { AnnouncementKind } from '../data/types'

export const KINDS: AnnouncementKind[] = ['Info', 'Penting', 'Pemeliharaan', 'Acara']
export const KIND_ICON: Record<AnnouncementKind, LucideIcon> = { Info: Info, Penting: TriangleAlert, Pemeliharaan: Wrench, Acara: CalendarHeart }
export const KIND_TONE: Record<AnnouncementKind, { icon: string; badge: 'sky' | 'rose' | 'peach' | 'sage' }> = {
  Info: { icon: 'bg-sky text-sky-ink', badge: 'sky' },
  Penting: { icon: 'bg-rose text-rose-ink', badge: 'rose' },
  Pemeliharaan: { icon: 'bg-peach text-peach-ink', badge: 'peach' },
  Acara: { icon: 'bg-sage text-sage-ink', badge: 'sage' },
}
