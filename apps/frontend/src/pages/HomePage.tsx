import { Link } from 'react-router-dom'
import { 
  CreditCardIcon, 
  QrCodeIcon, 
  MapPinIcon,
  BanknotesIcon
} from '@heroicons/react/24/outline'
import { useAuthStore } from '../stores/authStore'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'

export function HomePage() {
  const { user } = useAuthStore()

  // Fetch locations for display
  const { data: locations } = useQuery({
    queryKey: ['locations'],
    queryFn: api.getLocations,
  })

  if (!user) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Welcome to Suds City Auto
          </h2>
          <p className="text-gray-600 mb-8">
            Get your car sparkling clean at any of our 3 convenient locations!
          </p>
          <Link
            to="/login"
            className="btn-primary"
          >
            Sign In to Get Started
          </Link>
        </div>
      </div>
    )
  }

  const quickActions = [
    {
      name: 'Buy Credits',
      description: 'Purchase wash credits with great savings',
      href: '/credits',
      icon: CreditCardIcon,
      color: 'bg-primary-500',
    },
    {
      name: 'Subscribe',
      description: 'Monthly unlimited or family plans',
      href: '/subscriptions',
      icon: BanknotesIcon,
      color: 'bg-accent-500',
    },
    {
      name: 'Get QR Code',
      description: 'Show at kiosk to start your wash',
      href: '/qr',
      icon: QrCodeIcon,
      color: 'bg-green-500',
    },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Welcome message */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Ready for a wash?
        </h2>
        <p className="text-gray-600">
          You have <span className="font-semibold text-primary-800">{user.credits} credits</span> available
        </p>
      </div>

      {/* Quick actions */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
        <div className="grid gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.name}
                to={action.href}
                className="card hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-lg ${action.color} text-white`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{action.name}</h4>
                    <p className="text-sm text-gray-600">{action.description}</p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Locations */}
      {locations && locations.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Our Locations</h3>
          <div className="space-y-3">
            {locations.map((location) => (
              <div key={location.id} className="card">
                <div className="flex items-start space-x-3">
                  <MapPinIcon className="w-5 h-5 text-gray-400 mt-1" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{location.name}</h4>
                    <p className="text-sm text-gray-600">
                      {location.address}, {location.city}, {location.state} {location.zip}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">{location.phone}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
} 