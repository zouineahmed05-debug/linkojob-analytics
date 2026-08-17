import { Link } from 'react-router-dom'
import logo from '../assets/logo.jpeg'

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl shadow-md shadow-blue-600/30 transition-transform group-hover:scale-105">
        <img src={logo} alt="LinkoJob" className="h-full w-full object-cover" />
      </span>
      <span className={`font-display text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-dark'}`}>
        Linko<span className="text-primary">Job</span>
      </span>
    </Link>
  )
}
