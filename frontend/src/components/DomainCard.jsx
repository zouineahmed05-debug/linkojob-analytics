import { FiArrowUpRight, FiGrid } from 'react-icons/fi'

const PALETTE = ['#2563EB', '#0891B2', '#7C3AED', '#DB2777', '#EA580C', '#059669', '#4338CA', '#0D9488', '#B91C1C', '#3730A3', '#0369A1', '#15803D', '#A21CAF']

export default function DomainCard({ domain, index = 0 }) {
  const color = PALETTE[index % PALETTE.length]

  return (
    <div className="card animate-fadeUp p-5" style={{ animationDelay: `${index * 60}ms` }}>
      <div className="flex items-center justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${color}1A`, color }}>
          <FiGrid className="h-5 w-5" />
        </span>
        {typeof domain.growth === 'number' && (
          <span className={`flex items-center gap-0.5 text-xs font-bold ${domain.growth >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            <FiArrowUpRight className="h-3.5 w-3.5" /> {domain.growth}%
          </span>
        )}
      </div>

      <h3 className="mt-4 font-display text-base font-bold text-dark">{domain.name}</h3>
      <p className="text-sm text-slate-400">{domain.offers.toLocaleString('fr-FR')} offres actives</p>
    </div>
  )
}
