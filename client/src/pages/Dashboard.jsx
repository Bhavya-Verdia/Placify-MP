import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import api from '../utils/api'
import useDocumentTitle from '../hooks/useDocumentTitle'

import { FloatingPathsBackground } from '../components/ui/background-paths'

export default function Dashboard() {
  useDocumentTitle('Dashboard')
  const { user } = useAuth()
  const navigate = useNavigate()
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analysis/history')
      .then(res => { setAnalyses(res.data.analyses); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const latest = analyses[0] || null
  const statValues = {
    count: analyses.length,
    strength: latest?.resume_strength || '—',
    confidence: latest?.overall_confidence ? `${latest.overall_confidence}` : '—',
    ctc: latest?.salary_expected ? `${latest.salary_expected}` : '—',
  }

  const icons = ['robot_2', 'architecture', 'psychology', 'strategy']
  const bgColors = ['bg-primary-container/20 dark:bg-amber-900/20', 'bg-secondary-container/20 dark:bg-stone-700/20', 'bg-primary-container/20 dark:bg-amber-900/20', 'bg-secondary-container/20 dark:bg-stone-700/20']
  const textColors = ['text-primary dark:text-amber-400', 'text-secondary dark:text-stone-400', 'text-primary dark:text-amber-400', 'text-secondary dark:text-stone-400']

  return (
    <div
      className="bg-background dark:bg-[#141210] text-on-surface dark:text-stone-100 font-body min-h-screen selection:bg-primary-container selection:text-on-primary-container relative"
      style={{ isolation: 'isolate' }}
    >
      {/* Fixed background paths — z:0 paints after bg-background but under z-10 content */}
      <FloatingPathsBackground style={{ color: '#C48502' }} className="opacity-100" />

      <main className="pt-24 pb-16 md:pt-32 md:pb-24 px-6 md:px-12 max-w-7xl mx-auto relative z-10">
        {/* Welcome Header */}
        <header className="mb-8 md:mb-16">
          <h1 className="font-headline text-3xl md:text-7xl font-extrabold tracking-tighter text-on-surface dark:text-stone-100 mb-2">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}
          </h1>
          <p className="text-on-surface-variant dark:text-stone-400 text-sm md:text-lg max-w-2xl">
            Your career trajectory is currently outperforming 84% of your peer group. Ready for your next move?
          </p>
        </header>

        {/* Stats Bento Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8 md:mb-16">
          {/* Growth Card */}
          <div className="card-glass p-5 md:p-8 flex flex-col justify-between min-h-[140px]">
            <div>
              <span className="material-symbols-outlined mb-4 text-[var(--accent)]" style={{ fontVariationSettings: "'FILL' 1" }}>trending_up</span>
              <h3 className="section-label">Total Scans</h3>
            </div>
            <div className="mt-auto">
              <span className="font-headline text-3xl md:text-5xl font-black">{statValues.count}</span>
              <p className="text-xs text-stone-400 mt-1">career analyses</p>
            </div>
          </div>
          {/* Score Card */}
          <div className="card-glass p-5 md:p-8 flex flex-col justify-between min-h-[140px]">
            <div>
              <span className="material-symbols-outlined mb-4 text-[var(--accent)]" style={{ fontVariationSettings: "'FILL' 1" }}>stars</span>
              <h3 className="section-label">Skill Score</h3>
            </div>
            <div className="mt-auto">
              <span className="font-headline text-3xl md:text-5xl font-black">{statValues.strength}</span>
              <p className="text-xs text-stone-400 mt-1">resume strength /100</p>
            </div>
          </div>
          {/* Market Card */}
          <div className="card-solid p-5 md:p-8 flex flex-col justify-between min-h-[140px]">
            <div>
              <span className="material-symbols-outlined mb-4 text-[var(--accent)]" style={{ fontVariationSettings: "'FILL' 1" }}>hub</span>
              <h3 className="section-label">Confidence</h3>
            </div>
            <div className="mt-auto">
              <span className="font-headline text-3xl md:text-5xl font-black">{statValues.confidence}{statValues.confidence !== '—' ? '%' : ''}</span>
              <p className="text-xs text-stone-400 mt-1">market fit metric</p>
            </div>
          </div>
          {/* Expected CTC */}
          <div className="card-solid p-5 md:p-8 flex flex-col justify-between min-h-[140px]">
            <div>
              <span className="material-symbols-outlined mb-4 text-[var(--accent)]" style={{ fontVariationSettings: "'FILL' 1" }}>payments</span>
              <h3 className="section-label">Expected CTC</h3>
            </div>
            <div className="mt-auto">
              <div className="flex items-baseline gap-1">
                <span className="font-label text-xl font-medium text-[var(--accent)]">₹</span>
                <span className="font-headline text-2xl md:text-4xl font-black">{statValues.ctc}{statValues.ctc !== '—' ? 'L' : ''}</span>
              </div>
              <p className="text-xs text-stone-400 mt-1">Market standard max</p>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="mb-10 md:mb-20">
          <div className="card-glass relative p-6 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden rounded-[2.5rem]">
            <div style={{ position: 'absolute', top: -40, right: -40, width: 280, height: 280, borderRadius: '50%', background: 'var(--accent-glow)', filter: 'blur(60px)', pointerEvents: 'none' }} />
            <div className="relative z-10 text-center md:text-left">
              <h2 className="font-headline text-3xl md:text-5xl font-bold tracking-tighter mb-4 text-gradient-blue">Ready for a new career sprint?</h2>
              <p className="text-stone-400 text-lg">Run our latest neural analysis to find your next jump.</p>
            </div>
            <div className="relative z-10 shrink-0">
              <Link to="/analyze" className="btn-primary">
                Start New Analysis <span className="material-symbols-outlined">rocket_launch</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Analysis History Grid */}
        <section>
          <div className="flex items-center justify-between mb-6 md:mb-10">
            <h2 className="font-headline text-xl md:text-3xl font-extrabold tracking-tighter">Analysis History</h2>
            <Link to="/analyze" className="text-primary dark:text-amber-400 font-bold font-label flex items-center gap-2 hover:translate-x-1 transition-transform">
              New Scan <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>
          
          {loading ? (
            <div className="text-center py-10 md:py-20 text-stone-400 font-bold font-headline animate-pulse">
              Syncing Neural History...
            </div>
          ) : analyses.length === 0 ? (
            <div className="text-center py-10 md:py-20 card-glass flex flex-col items-center">
              <h3 className="font-headline text-2xl font-bold mb-4">No analysis history yet</h3>
              <p className="text-stone-400 mb-8">Begin your journey by uploading your resume.</p>
              <Link to="/analyze" className="btn-primary">Start Now</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
              {analyses.map((analysis, i) => (
                <div key={analysis.id} onClick={() => navigate(`/results/${analysis.id}`)} className="card-glass p-5 md:p-10 group cursor-pointer">
                  <div className="flex justify-between items-start mb-4 md:mb-10">
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                      <span className="material-symbols-outlined text-[var(--accent)] scale-125">{icons[i % 4]}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-headline text-2xl md:text-4xl font-black">{analysis.overall_confidence || 85}%</span>
                      <p className="section-label">Match Score</p>
                    </div>
                  </div>
                  <h3 className="font-headline text-lg md:text-2xl font-bold mb-2 break-words line-clamp-2">{analysis.predicted_role}</h3>
                  <p className="text-stone-400 mb-10 font-medium">{analysis.predicted_tier} Tier Target</p>
                  <div className="flex items-center justify-between pt-6 border-t border-white/10">
                    <div>
                      <p className="section-label mb-1">Estimated Comp</p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm font-bold text-[var(--accent)]">₹</span>
                        <span className="text-xl font-bold group-hover:text-[var(--accent)] transition-colors">{analysis.salary_expected}L</span>
                      </div>
                    </div>
                    <button className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-[var(--accent)] group-hover:text-black transition-all duration-300">
                      <span className="material-symbols-outlined">north_east</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
