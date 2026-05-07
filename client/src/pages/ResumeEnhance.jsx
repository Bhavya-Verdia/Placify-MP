import { useState, useCallback } from 'react'
import useDocumentTitle from '../hooks/useDocumentTitle'
import { useToast } from '../context/useToast'
import api from '../utils/api'
import { GLSLHills } from '../components/ui/glsl-hills'

const ROLE_OPTIONS = ['Software Developer', 'Frontend Developer', 'Backend Developer', 'Full-Stack Developer', 'ML Engineer', 'Data Analyst', 'Data Scientist', 'DevOps Engineer']

export default function ResumeEnhance() {
  useDocumentTitle('Resume Enhancer')
  const toast = useToast()
  const [resumeText, setResumeText] = useState('')
  const [targetRole, setTargetRole] = useState('Software Developer')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault()
    if (!resumeText.trim() || resumeText.trim().length < 100) {
      setError('Please paste at least 100 characters of your resume text.')
      return
    }
    setLoading(true)
    setError('')
    setResults(null)
    try {
      const formData = new FormData()
      formData.append('resume_text', resumeText)
      formData.append('target_role', targetRole)
      const response = await api.post('/resume/enhance', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResults(response.data)
      toast.success('Resume analysis complete!')
    } catch (err) {
      let detail = err.response?.data?.detail
      if (Array.isArray(detail)) detail = detail.map(d => d.msg).join(', ')
      setError(detail || 'Enhancement failed. Please try again.')
      toast.error('Enhancement failed')
    } finally {
      setLoading(false)
    }
  }, [resumeText, targetRole, toast])

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  return (
    <div className="font-body text-on-surface dark:text-stone-100 min-h-screen flex flex-col relative">
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-50"><GLSLHills width="100%" height="100%" /></div>
      <main className="flex-grow pt-24 pb-16 px-6 max-w-6xl mx-auto w-full relative z-10 space-y-12">
        <header className="text-center space-y-4">
          <h1 className="text-4xl md:text-6xl font-black font-headline tracking-tighter">Resume <span className="text-amber-500">Enhancer</span></h1>
          <p className="text-stone-400 font-light max-w-2xl mx-auto">Paste your resume text and target role to get AI-powered bullet points and formatting suggestions.</p>
        </header>

        {error && <div className="p-4 bg-amber-900/20 border border-amber-500/30 rounded-xl text-amber-400 font-bold text-center">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-stone-900/60 backdrop-blur-md p-8 rounded-[2rem] border border-stone-800 shadow-xl">
          <div className="md:col-span-2 space-y-4">
            <label className="text-xs font-bold uppercase tracking-widest text-stone-400">Resume Content</label>
            <textarea
              className="w-full h-64 bg-stone-950/50 border border-stone-800 rounded-2xl p-4 text-stone-200 focus:border-amber-500 outline-none transition-colors resize-none"
              placeholder="Paste your resume text here..."
              value={resumeText} onChange={(e) => setResumeText(e.target.value)}
            />
          </div>
          <div className="space-y-6 flex flex-col">
            <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-widest text-stone-400">Target Role</label>
              <select
                className="w-full bg-stone-950/50 border border-stone-800 rounded-xl p-3 text-stone-200 outline-none focus:border-amber-500"
                value={targetRole} onChange={(e) => setTargetRole(e.target.value)}
              >
                {ROLE_OPTIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <button disabled={loading} type="submit" className="mt-auto w-full py-4 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded-xl font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2">
              {loading ? <span className="material-symbols-outlined animate-spin">sync</span> : <span className="material-symbols-outlined">auto_awesome</span>}
              {loading ? 'Enhancing...' : 'Enhance Resume'}
            </button>
          </div>
        </form>

        {results && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Score and Summary section */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-stone-900/60 border border-stone-800 p-8 rounded-[2rem] flex flex-col items-center justify-center text-center space-y-2">
                <div className="relative">
                  <svg className="w-24 h-24 transform -rotate-90">
                    <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-stone-800" />
                    <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={2 * Math.PI * 40} strokeDashoffset={2 * Math.PI * 40 * (1 - (results.overall_score || 0) / 100)} className="text-amber-500" />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-2xl font-black">{results.overall_score || 0}</span>
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-stone-500">Overall Score</p>
              </div>
              <div className="md:col-span-3 bg-stone-900/60 border border-stone-800 p-8 rounded-[2rem] flex flex-col justify-center">
                <h3 className="text-xs font-bold uppercase tracking-widest text-amber-500 mb-2">AI Assessment</h3>
                <p className="text-stone-300 leading-relaxed italic">"{results.summary}"</p>
              </div>
            </div>

            {results.suggestions?.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold font-headline">Targeted Improvements</h2>
                <div className="grid gap-4">
                  {results.suggestions.map((s, i) => (
                    <div key={i} className="bg-stone-900/60 border border-stone-800 p-6 rounded-[1.5rem] group hover:border-amber-500/30 transition-colors">
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 bg-stone-800 text-stone-500 rounded-full border border-stone-700">{s.category || 'general'}</span>
                          </div>
                          <p className="text-stone-500 text-sm italic line-through decoration-stone-600/50">"{s.original}"</p>
                          <p className="text-amber-400 font-bold text-lg leading-tight">"{s.improved || s.enhanced}"</p>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => handleCopy(s.improved || s.enhanced)} 
                          aria-label="Copy improved text"
                          className="p-3 bg-stone-800/50 hover:bg-amber-600 rounded-xl text-stone-400 hover:text-stone-950 transition-all shrink-0"
                        >
                          <span className="material-symbols-outlined text-xl">content_copy</span>
                        </button>
                      </div>
                      <div className="mt-4 pt-4 border-t border-stone-800/50 flex items-start gap-3">
                        <span className="material-symbols-outlined text-amber-500/50 text-sm mt-0.5">info</span>
                        <p className="text-xs text-stone-400 leading-relaxed">{s.issue || s.reasoning}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
