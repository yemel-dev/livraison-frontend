import { Link } from 'react-router-dom'

export default function LiveTrackLogo({ linkTo = '/', className = '', light = false }) {
  const textClass = light ? 'text-white' : 'text-blue-800'
  const boxClass = light ? 'bg-white text-blue-800' : 'bg-blue-800 text-white'

  const content = (
    <div className={`flex items-center gap-2 ${className}`}>
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold ${boxClass}`}
      >
        LT
      </span>
      <span className={`text-lg font-bold tracking-tight ${textClass}`}>LiveTrack</span>
    </div>
  )

  if (linkTo) {
    return <Link to={linkTo}>{content}</Link>
  }

  return content
}
