import LiveTrackLogo from '../LiveTrackLogo'

export default function AuthCard({ children, footer }) {
  return (
    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
      <div className="mb-6 text-center">
        <div className="flex justify-center">
          <LiveTrackLogo linkTo={null} />
        </div>
        <p className="mt-2 text-sm text-blue-500">Plateforme de suivi</p>
        <hr className="mt-6 border-gray-200" />
      </div>
      {children}
      {footer && (
        <div className="mt-6 border-t border-gray-100 pt-6 text-center text-sm text-gray-500">
          {footer}
        </div>
      )}
    </div>
  )
}
