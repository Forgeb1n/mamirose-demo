import GuideList from '../components/GuideList'
import { PageHeader } from '../layouts/PanelShell'
import { MobileShell, TopBar } from '../layouts/MobileShell'

export function PanelGuide({ role }: { role: 'penjaga' | 'owner' }) {
  return <><PageHeader title="Panduan" desc="Langkah singkat untuk pekerjaan sehari-hari." /><GuideList role={role} /></>
}

export function TenantGuide() {
  return <MobileShell nav="auto"><TopBar title="Panduan" back="/penghuni" /><div className="px-5 pb-6"><GuideList role="penghuni" /></div></MobileShell>
}
