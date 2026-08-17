import { useEffect, useState } from 'react'
import { api } from '../services/api'
import Table from './Table'

const columns = [
  { key: 'title', label: 'Poste', render: (r) => <span className="font-semibold text-dark">{r.title}</span> },
  { key: 'company', label: 'Entreprise' },
  { key: 'city', label: 'Ville' },
  {
    key: 'contractType',
    label: 'Contrat',
    render: (r) => <span className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700">{r.contractType || '—'}</span>
  },
  {
    key: 'postedAt',
    label: 'Publiée le',
    render: (r) => (r.postedAt ? new Date(r.postedAt).toLocaleDateString('fr-FR') : '—')
  }
]

export default function LatestJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .getJobs({ page: 1, limit: 6, sort: '-postedAt' })
      .then((res) => setJobs(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="font-display text-base font-bold text-dark">Dernières offres d'emploi</h3>
        <p className="text-xs text-slate-400">Publications les plus récentes sur la plateforme</p>
      </div>
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-50" />
      ) : (
        <Table columns={columns} rows={jobs} keyField="_id" />
      )}
    </div>
  )
}
