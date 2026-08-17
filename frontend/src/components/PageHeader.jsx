export default function PageHeader({ eyebrow, title, description }) {
  return (
    <div className="border-b border-slate-100 bg-white">
      <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-12">
        {eyebrow && <p className="section-eyebrow mb-2 animate-fadeUp">{eyebrow}</p>}
        <h1 className="animate-fadeUp text-3xl font-extrabold text-dark lg:text-4xl" style={{ animationDelay: '80ms' }}>
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-2xl animate-fadeUp text-sm leading-relaxed text-slate-500 lg:text-base" style={{ animationDelay: '140ms' }}>
            {description}
          </p>
        )}
      </div>
    </div>
  )
}
