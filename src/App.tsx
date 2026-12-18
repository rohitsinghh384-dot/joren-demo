import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from './components'
import { Hub } from './pages/Hub'
import { Inbox } from './pages/Inbox'
import { CustomerApp } from './pages/customer/CustomerApp'
import { StaffApp } from './pages/staff/StaffApp'
import { OwnerApp } from './pages/owner/OwnerApp'

export function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<Hub />} />
        <Route path="/m/:slug/:table" element={<CustomerApp />} />
        <Route path="/m/:slug/:table/me" element={<CustomerApp />} />
        <Route path="/staff/:slug" element={<StaffApp />} />
        <Route path="/owner/:slug" element={<OwnerApp />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  )
}
