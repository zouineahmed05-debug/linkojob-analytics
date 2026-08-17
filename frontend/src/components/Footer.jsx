import { Link } from 'react-router-dom'
import { FiMail, FiGithub, FiLinkedin } from 'react-icons/fi'
import Logo from './Logo'
import { sectionPath, SECTION_KEYS } from '../utils/sections'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-4 lg:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500">
            Plateforme d'analyse des tendances du marché de l'emploi au Maroc.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-dark">Navigation</h4>
          <ul className="space-y-2 text-sm text-slate-500">
            <li><Link to={sectionPath(SECTION_KEYS.DASHBOARD)} className="hover:text-primary">Dashboard</Link></li>
            <li><Link to={sectionPath(SECTION_KEYS.JOBS)} className="hover:text-primary">Contrats</Link></li>
            <li><Link to={sectionPath(SECTION_KEYS.COMPANIES)} className="hover:text-primary">Entreprises</Link></li>
            <li><Link to={sectionPath(SECTION_KEYS.TRENDS)} className="hover:text-primary">Tendances</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-dark">Ressources</h4>
          <ul className="space-y-2 text-sm text-slate-500">
            <li><Link to={sectionPath(SECTION_KEYS.DOMAINS)} className="hover:text-primary">Domaines d'activité</Link></li>
            <li><Link to={sectionPath(SECTION_KEYS.SKILLS)} className="hover:text-primary">Compétences recherchées</Link></li>
            <li><Link to={sectionPath(SECTION_KEYS.CITIES)} className="hover:text-primary">Villes qui recrutent</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-dark">Contact</h4>
          <div className="flex gap-3">
            <a href="#" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-slate-500 hover:bg-primary-50 hover:text-primary"><FiMail /></a>
            <a href="#" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-slate-500 hover:bg-primary-50 hover:text-primary"><FiLinkedin /></a>
            <a href="#" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-slate-500 hover:bg-primary-50 hover:text-primary"><FiGithub /></a>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} LinkoJob Analytics. Tous droits réservés.
      </div>
    </footer>
  )
}
