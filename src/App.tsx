import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Toaster } from './components/ui'
import { useStore } from './store'
import RoleSwitcher from './components/RoleSwitcher'
import Landing from './pages/Landing'
import PublicHome from './pages/public/Home'
import RoomDetail from './pages/public/RoomDetail'
import BookingForm from './pages/public/BookingForm'
import BookingPay from './pages/public/BookingPay'
import Registration from './pages/public/Registration'
import Login from './pages/Login'
import AccountGate from './components/AccountGate'
import Notifications from './pages/tenant/Notifications'
import CandidateStatus from './pages/tenant/Status'
import Account from './pages/tenant/Account'
import TenantHome from './pages/tenant/Home'
import TenantBills from './pages/tenant/Bills'
import TenantPay from './pages/tenant/Pay'
import TenantContract from './pages/tenant/Contract'
import TenantReport from './pages/tenant/Report'
import TenantCheckout from './pages/tenant/Checkout'
import TenantTransfer from './pages/tenant/Transfer'
import TenantProfile from './pages/tenant/Profile'
import TenantAnnouncements from './pages/tenant/Announcements'
import GuardQueue from './pages/guard/Queue'
import QueueForm from './pages/public/QueueForm'
import GuardAnnouncements from './pages/guard/Announcements'
import GuardLayout from './pages/guard/Layout'
import GuardOverview from './pages/guard/Overview'
import GuardRooms from './pages/guard/Rooms'
import GuardRegistrations from './pages/guard/Registrations'
import GuardTenants from './pages/guard/Tenants'
import GuardBills from './pages/guard/Bills'
import GuardTickets from './pages/guard/Tickets'
import OwnerLayout from './pages/owner/Layout'
import OwnerDashboard from './pages/owner/Dashboard'
import OwnerReports from './pages/owner/Reports'
import OwnerJournals from './pages/owner/Journals'
import OwnerTransactions from './pages/owner/Transactions'
import OwnerCoa from './pages/owner/Coa'
import OwnerTax from './pages/owner/Tax'
import OwnerRoomTypes from './pages/owner/RoomTypes'
import OwnerStaff from './pages/owner/Staff'
import OwnerBlacklist from './pages/owner/Blacklist'
import OwnerVersions, { OwnerVersionDetail } from './pages/owner/Versions'
import { PanelGuide, TenantGuide } from './pages/Guide'

/** /penghuni: yang sudah check-in melihat beranda penuh, selainnya melihat status pendaftaran. */
function HomeSwitch() {
  const s = useStore()
  const resident = s.tenants.some(t => (t.userId ?? t.id) === s.session.userId && t.status === 'aktif')
  return resident ? <TenantHome /> : <CandidateStatus />
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return <>
    <ScrollTop />
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/cari" element={<PublicHome />} />
      <Route path="/cari/info-booking" element={<Navigate to="/penghuni" replace />} />
      <Route path="/masuk" element={<Login />} />
      <Route path="/cari/kamar/:typeId" element={<RoomDetail />} />
      <Route path="/cari/booking/:typeId" element={<BookingForm />} />
      <Route path="/cari/antri/:typeId" element={<QueueForm />} />
      <Route path="/cari/bayar/:bookingId" element={<AccountGate need="user"><BookingPay /></AccountGate>} />
      <Route path="/cari/daftar/:bookingId" element={<AccountGate need="user"><Registration /></AccountGate>} />
      <Route path="/cari/status/:bookingId" element={<Navigate to="/penghuni" replace />} />


      <Route path="/penghuni" element={<AccountGate need="user"><HomeSwitch /></AccountGate>} />
      <Route path="/penghuni/notifikasi" element={<AccountGate need="user"><Notifications /></AccountGate>} />
      <Route path="/penghuni/panduan" element={<AccountGate need="resident"><TenantGuide /></AccountGate>} />
      <Route path="/penghuni/akun" element={<AccountGate need="user"><Account /></AccountGate>} />
      <Route path="/penghuni/bayar/:invoiceId" element={<AccountGate need="approved"><TenantPay /></AccountGate>} />
      <Route path="/penghuni/kontrak" element={<AccountGate need="approved"><TenantContract /></AccountGate>} />
      <Route path="/penghuni/tagihan" element={<AccountGate need="resident"><TenantBills /></AccountGate>} />
      <Route path="/penghuni/lapor" element={<AccountGate need="resident"><TenantReport /></AccountGate>} />
      <Route path="/penghuni/profil" element={<AccountGate need="resident"><TenantProfile /></AccountGate>} />
      <Route path="/penghuni/info" element={<AccountGate need="resident"><TenantAnnouncements /></AccountGate>} />
      <Route path="/penghuni/pindah" element={<AccountGate need="resident"><TenantTransfer /></AccountGate>} />
      <Route path="/penghuni/checkout" element={<AccountGate need="resident"><TenantCheckout /></AccountGate>} />

      <Route path="/penjaga" element={<GuardLayout />}>
        <Route index element={<GuardOverview />} />
        <Route path="kamar" element={<GuardRooms />} />
        <Route path="antrean" element={<GuardQueue />} />
        <Route path="pendaftaran" element={<GuardRegistrations />} />
        <Route path="penghuni" element={<GuardTenants />} />
        <Route path="tagihan" element={<GuardBills />} />
        <Route path="tiket" element={<GuardTickets />} />
        <Route path="pengumuman" element={<GuardAnnouncements />} />
        <Route path="panduan" element={<PanelGuide role="penjaga" />} />
      </Route>

      <Route path="/owner" element={<OwnerLayout />}>
        <Route index element={<OwnerDashboard />} />
        <Route path="denah" element={<GuardRooms />} />
        <Route path="antrean" element={<GuardQueue />} />
        <Route path="pendaftaran" element={<GuardRegistrations />} />
        <Route path="penghuni" element={<GuardTenants />} />
        <Route path="tagihan" element={<GuardBills />} />
        <Route path="tiket" element={<GuardTickets />} />
        <Route path="pengumuman" element={<GuardAnnouncements />} />
        <Route path="panduan" element={<PanelGuide role="owner" />} />
        <Route path="laporan" element={<OwnerReports />} />
        <Route path="transaksi" element={<OwnerTransactions />} />
        <Route path="jurnal" element={<OwnerJournals />} />
        <Route path="coa" element={<OwnerCoa />} />
        <Route path="pajak" element={<OwnerTax />} />
        <Route path="daftar-hitam" element={<OwnerBlacklist />} />
        <Route path="kamar" element={<OwnerRoomTypes />} />
        <Route path="penjaga" element={<OwnerStaff />} />
        <Route path="versi" element={<OwnerVersions />} />
        <Route path="versi/:version" element={<OwnerVersionDetail />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <RoleSwitcher />
    <Toaster />
  </>
}
