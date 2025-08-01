import { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { 
  HomeIcon, 
  CreditCardIcon, 
  QrCodeIcon, 
  ClockIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  BanknotesIcon
} from '@heroicons/react/24/outline'
import { useAuthStore } from '../stores/authStore'
import { BrandHeader } from './BrandHeader'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const { user, logout } = useAuthStore()
  
  // Hide navigation on kiosk page
  const isKioskPage = location.pathname === '/kiosk'
  const isLoginPage = location.pathname === '/login'

  if (isKioskPage) {
    return <div className="min-h-screen bg-gray-100">{children}</div>
  }

  const navigation = [
    { name: 'Home', href: '/', icon: HomeIcon },
    { name: 'Buy Credits', href: '/credits', icon: CreditCardIcon },
    { name: 'Subscriptions', href: '/subscriptions', icon: BanknotesIcon },
    { name: 'My QR Code', href: '/qr', icon: QrCodeIcon },
    { name: 'History', href: '/orders', icon: ClockIcon },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <BrandHeader />
      
      {/* Main content */}
      <main className="pb-20">
        {children}
      </main>

      {/* Bottom navigation - mobile first */}
      {!isLoginPage && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
          <div className="flex items-center justify-around py-2">
            {navigation.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.href
              
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={`flex flex-col items-center py-2 px-3 text-xs font-medium rounded-lg ${
                    isActive
                      ? 'text-primary-800 bg-primary-50'
                      : 'text-gray-600 hover:text-primary-700'
                  }`}
                >
                  <Icon className="w-6 h-6 mb-1" />
                  {item.name}
                </NavLink>
              )
            })}
            
            {/* Admin/Settings */}
            <NavLink
              to="/admin"
              className={`flex flex-col items-center py-2 px-3 text-xs font-medium rounded-lg ${
                location.pathname === '/admin'
                  ? 'text-primary-800 bg-primary-50'
                  : 'text-gray-600 hover:text-primary-700'
              }`}
            >
              <Cog6ToothIcon className="w-6 h-6 mb-1" />
              Dashboard
            </NavLink>
          </div>
        </nav>
      )}
    </div>
  )
} 