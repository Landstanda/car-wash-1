import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { CreditPacksPage } from './pages/CreditPacksPage'
import { SubscriptionsPage } from './pages/SubscriptionsPage'
import { QRCodePage } from './pages/QRCodePage'
import { OrderHistoryPage } from './pages/OrderHistoryPage'
import { AdminDashboard } from './pages/AdminDashboard'
import { KioskPage } from './pages/KioskPage'
import { MockCheckoutPage } from './pages/MockCheckoutPage'
import { useAuthStore } from './stores/authStore'

function App() {
  const { user } = useAuthStore()

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        
        {/* Protected routes - in real app would have auth guard */}
        <Route path="/credits" element={<CreditPacksPage />} />
        <Route path="/subscriptions" element={<SubscriptionsPage />} />
        <Route path="/qr" element={<QRCodePage />} />
        <Route path="/orders" element={<OrderHistoryPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        
        {/* Kiosk and checkout */}
        <Route path="/kiosk" element={<KioskPage />} />
        <Route path="/mock-checkout" element={<MockCheckoutPage />} />
      </Routes>
    </Layout>
  )
}

export default App 