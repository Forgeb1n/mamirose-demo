import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useStore } from '../store'

/** Lonceng notifikasi akun: badge angka belum dibaca, membuka /penghuni/notifikasi. */
export function NotifBell() {
  const userId = useStore(s => s.session.userId)
  const unread = useStore(s => s.outbox.filter(o => o.userId === userId && o.channel === 'push' && !o.readAt).length)
  return <Link to="/penghuni/notifikasi" aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ''}`} className="size-10 rounded-full bg-white border border-line grid place-items-center relative shadow-sm">
    <Bell size={18} />{unread > 0 && <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-ink text-white text-[11px] font-bold grid place-items-center">{unread > 9 ? '9+' : unread}</span>}
  </Link>
}
