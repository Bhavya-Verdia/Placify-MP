import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import useDocumentTitle from '../hooks/useDocumentTitle'

import { GLSLHills } from '../components/ui/glsl-hills'

const MAX_FILE_SIZE = 5 * 1024 * 1024

const COMM_LEVELS = [
  { value: 1, label: '1 — Basic' },
  { value: 2, label: '2 — Conversational' },
  { value: 3, label: '3 — Proficient' },
  { value: 4, label: '4 — Fluent' },
  { value: 5, label: '5 — Native / Expert' },
]

export default function Analyze() {
  useDocumentTitle('Analyze')
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [aptitude, setAptitude] = useState(85)
  const [communication, setCommunication] = useState(3)
  const [codingProblems, setCodingProblems] = useState(124)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')


  const getErrorMessage = (err, fallback) => {
    const detail = err.response?.data?.detail
    if (Array.isArray(detail)) return detail[0]?.msg || fallback
    return detail || fallback
  }

  const acceptSelectedFile = (selected) => {
    if (!selected) return
    if (selected.type !== 'application/pdf') { setError('Please upload a PDF file'); return }
    if (selected.size > MAX_FILE_SIZE) { setError('File must be smaller than 5MB'); return }
    setFile(selected); setError('')
  }

  const handleDragOver  = (e) => { e.preventDefault(); setDragOver(true) }
  const handleDragLeave = () => setDragOver(false)
  const handleDrop      = (e) => { e.preventDefault(); setDragOver(false); acceptSelectedFile(e.dataTransfer.files[0]) }
  const handleFileSelect= (e) => acceptSelectedFile(e.target.files[0])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) { setError('Please upload your resume (PDF)'); return }
    setError(''); setLoading(true)
    try {
      const formData = new FormData()
      formData.append('resume', file)
      formData.append('aptitude_score', aptitude)
      formData.append('communication_score', communication)
      formData.append('coding_problems_solved', codingProblems)
      const res = await api.post('/analysis', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      navigate(`/results/${res.data.id}`, { state: { analysis: res.data } })
    } catch (err) {
      setError(getErrorMessage(err, 'Analysis failed. Please try again.'))
      setLoading(false)
    }
  }

  return (
    <div className="font-body text-on-surface dark:text-stone-100 min-h-screen flex flex-col selection:bg-primary-container selection:text-on-primary-container relative">
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <GLSLHills width="100%" height="100%" />
      </div>
      {/* Main Content Canvas */}
      <main className="flex-grow flex flex-col items-center justify-center pt-24 pb-16 md:pt-32 md:pb-24 px-6 max-w-7xl mx-auto w-full relative z-10">

        {/* Header Section */}
        <header className="text-center mb-8 md:mb-16 space-y-4">
          <h1 className="text-3xl md:text-7xl font-black font-headline tracking-tighter text-on-surface dark:text-stone-100 leading-none">
            Analyze <span style={{ color: 'var(--accent)' }}>Intelligence.</span>
          </h1>
          <p className="text-sm md:text-lg text-on-surface-variant dark:text-stone-400 max-w-xl mx-auto font-light">
            Upload your portfolio and calibrate your core competencies for high-precision career placement matching.
          </p>
        </header>

        {error && (
          <div className="w-full max-w-2xl mb-8 p-4 bg-primary/5 dark:bg-amber-900/15 border border-primary/10 dark:border-amber-500/20 rounded-xl text-center text-primary dark:text-amber-300 font-bold">
            {error}
          </div>
        )}

        {/* Dynamic Grid Layout */}
        <form onSubmit={handleSubmit} className="w-full pointer-events-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 w-full items-stretch">

            {/* Left: Upload Dropzone */}
            <section className="lg:col-span-7 group">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
                className={`h-full min-h-[200px] md:min-h-[320px] border-2 border-dashed ${dragOver ? 'border-[var(--accent)] bg-[var(--accent-glow)]' : 'border-white/10'} rounded-[2rem] card-glass p-6 md:p-12 flex flex-col items-center justify-center hover:border-[var(--accent)] hover:bg-[var(--surface-hover)] group-hover:shadow-[0_40px_80px_rgba(201,168,76,0.08)] relative overflow-hidden cursor-pointer`}
                style={{ transition: 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)' }}
              >
                <div className="absolute -top-24 -left-24 w-64 h-64 bg-[var(--accent-glow)] blur-[100px] rounded-full" />
                <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white/5 blur-[100px] rounded-full" />

                <input id="resume-upload" ref={fileInputRef} type="file" accept=".pdf" onChange={handleFileSelect} className="hidden" />

                <div className="relative z-10 flex flex-col items-center text-center space-y-6">
                  {file ? (
                    <>
                      <div className="w-16 h-16 md:w-24 md:h-24 bg-[var(--accent-glow)] rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(0,0,0,0.12)] transition-transform duration-500 group-hover:scale-110">
                        <span className="material-symbols-outlined text-3xl md:text-5xl text-[var(--accent)]">check_circle</span>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-3xl font-headline font-bold tracking-tight text-[var(--accent)]">{file.name}</h3>
                        <p className="text-[var(--accent)]/60 font-medium">{(file.size / 1024).toFixed(0)} KB · Click to replace</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 md:w-24 md:h-24 bg-[var(--accent-glow)] rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(0,0,0,0.12)] transition-transform duration-500 group-hover:scale-110">
                        <span className="material-symbols-outlined text-3xl md:text-5xl text-[var(--accent)]">cloud_upload</span>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl md:text-3xl font-headline font-bold tracking-tight text-[#f0ebe4]">Upload Portfolio</h3>
                        <p className="text-stone-400 font-medium">Drag and drop your PDF file here</p>
                      </div>
                    </>
                  )}
                  <button type="button" className="btn-outline mt-4">
                    Browse Files
                  </button>
                </div>
              </div>
            </section>

            {/* Right: Configuration Controls */}
            <section className="lg:col-span-5">
              <div className="card-glass h-full p-6 md:p-10 space-y-6 md:space-y-8 flex flex-col">
                <h4 className="text-base md:text-xl font-headline font-bold tracking-tight border-b border-white/10 pb-6 text-[#f0ebe4]">Calibration Profiles</h4>

                {/* Aptitude Slider */}
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <label className="section-label">Aptitude Score</label>
                    <span className="font-bold font-headline text-2xl" style={{ color: 'var(--accent)' }}>{aptitude}<span className="text-xs text-stone-500 ml-1">%</span></span>
                  </div>
                  <input className="w-full" max="100" min="0" type="range" value={aptitude} onChange={(e) => setAptitude(Number(e.target.value))} />
                </div>

                {/* Communication — segmented pill buttons */}
                <div className="space-y-3">
                  <label className="font-headline font-bold text-xs uppercase tracking-widest text-on-surface-variant dark:text-stone-400">Communication Style</label>
                  <div className="flex gap-2">
                    {COMM_LEVELS.map(l => (
                      <button
                        key={l.value}
                        type="button"
                        onClick={() => setCommunication(l.value)}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-bold font-headline transition-all ${
                          communication === l.value
                            ? 'bg-[var(--accent)] text-black shadow-sm'
                            : 'bg-white/5 text-stone-400 border border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {l.value}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-on-surface-variant/60 dark:text-stone-500 font-medium">{COMM_LEVELS.find(l => l.value === communication)?.label}</p>
                </div>

                {/* Solved Problems Numeric */}
                <div className="space-y-4">
                  <label className="font-headline font-bold text-xs uppercase tracking-widest text-on-surface-variant dark:text-stone-400">Complex Problems Solved</label>
                  <div className="flex items-center bg-white/60 dark:bg-stone-800/60 border border-outline-variant/20 dark:border-stone-700 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-primary">
                    <span className="material-symbols-outlined px-4 text-on-surface-variant dark:text-stone-400">terminal</span>
                    <input className="w-full border-none bg-transparent py-4 text-on-surface font-bold focus:ring-0 outline-none" placeholder="000" type="number" min="0" value={codingProblems} onChange={(e) => setCodingProblems(Number(e.target.value))} />
                  </div>
                </div>

                <div className="mt-auto pt-6 text-center">
                  <p className="text-[10px] text-on-surface-variant dark:text-stone-500 uppercase tracking-[0.2em] font-bold">Calibration Active</p>
                </div>
              </div>
            </section>
          </div>

          {/* Call to Action */}
          <div className="mt-8 md:mt-20 w-full max-w-xl mx-auto flex flex-col items-center">
            <button disabled={loading} type="submit" className="btn-primary w-full py-4 md:py-8 px-6 md:px-12 rounded-[2rem] font-headline font-black text-lg md:text-3xl tracking-tighter uppercase disabled:opacity-50 h-auto">
              <div className="relative z-10 flex items-center justify-center gap-6">
                <span>{loading ? 'Processing Neural Data...' : 'Launch AI Engine'}</span>
                <span className={`material-symbols-outlined text-2xl md:text-4xl ${loading ? 'animate-spin' : 'animate-pulse'}`}>{loading ? 'sync' : 'bolt'}</span>
              </div>
            </button>
            <p className="text-center mt-6 text-stone-500 font-medium text-sm flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>security</span>
              Data is encrypted and processed in isolated VPC environments.
            </p>
          </div>
        </form>
      </main>
    </div>
  )
}
