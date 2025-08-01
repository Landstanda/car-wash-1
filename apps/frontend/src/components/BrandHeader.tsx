import { useAuthStore } from '../stores/authStore'

export function BrandHeader() {
  const { user } = useAuthStore()

  return (
    <header className="bg-primary-800 text-white">
      <div className="px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Suds City Auto</h1>
            <p className="text-primary-200 text-sm">3 Convenient Locations</p>
            <p className="text-primary-300 text-xs">Powered by Travel Clean</p>
          </div>
          
          {user && (
            <div className="text-right">
              <div className="flex items-center space-x-2">
                <div className="credit-badge">
                  {user.credits} Credits
                </div>
              </div>
              <p className="text-primary-200 text-sm mt-1">
                Welcome, {user.name.split(' ')[0]}!
              </p>
            </div>
          )}
        </div>
      </div>
    </header>
  )
} 