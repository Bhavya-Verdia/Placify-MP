import { useState, useRef, useEffect } from 'react'
import api from '../utils/api'
import { GLSLHills } from '../components/ui/glsl-hills'
import useDocumentTitle from '../hooks/useDocumentTitle'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import vscDarkPlus from 'react-syntax-highlighter/dist/esm/styles/prism/vsc-dark-plus.js'

export default function MockInterview() {
  useDocumentTitle('Mock Interview')
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [interviewStarted, setInterviewStarted] = useState(false)
  const [targetRole, setTargetRole] = useState('Software Engineer')
  
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  useEffect(() => scrollToBottom(), [messages])

  const startInterview = async () => {
    setLoading(true)
    setInterviewStarted(true)
    setMessages([])
    try {
      const response = await api.post('/interview/start', { role: targetRole })
      setMessages([{ role: 'assistant', content: response.data.reply }])
    } catch {
      setMessages([{ role: 'system', content: 'Failed to start interview. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const response = await api.post('/interview/chat', { message: userMessage })
      setMessages(prev => [...prev, { role: 'assistant', content: response.data.reply }])
    } catch {
      setMessages(prev => [...prev, { role: 'system', content: 'Failed to send message.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="font-body text-on-surface dark:text-stone-100 min-h-screen flex flex-col relative">
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-50"><GLSLHills width="100%" height="100%" /></div>
      
      <main className="flex-grow pt-24 pb-16 px-6 max-w-4xl mx-auto w-full relative z-10 flex flex-col h-[calc(100vh-80px)]">
        <header className="text-center space-y-2 mb-8 shrink-0">
          <h1 className="text-3xl md:text-5xl font-black font-headline tracking-tighter">Mock <span className="text-amber-500">Interviews</span></h1>
          <p className="text-stone-400 font-light max-w-xl mx-auto text-sm">Practice your technical and behavioral interviews with Placify AI.</p>
        </header>

        {!interviewStarted ? (
          <div className="flex-grow flex items-center justify-center">
            <div className="bg-stone-900/60 backdrop-blur-md p-8 rounded-[2rem] border border-stone-800 shadow-xl w-full max-w-md space-y-6 text-center">
              <span className="material-symbols-outlined text-6xl text-amber-500">record_voice_over</span>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold font-headline">Ready to practice?</h2>
                <p className="text-stone-400 text-sm">Select your target role and begin the simulated interview process.</p>
              </div>
              <div className="space-y-4 text-left">
                <label className="text-xs font-bold uppercase tracking-widest text-stone-400 block">Target Role</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full bg-stone-950/50 border border-stone-800 rounded-xl p-4 text-stone-200 outline-none focus:border-amber-500"
                  placeholder="e.g. Frontend Developer"
                />
              </div>
              <button 
                onClick={startInterview}
                disabled={loading}
                className="w-full py-4 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded-xl font-bold uppercase tracking-widest transition-colors flex justify-center items-center gap-2"
              >
                {loading ? <span className="material-symbols-outlined animate-spin">sync</span> : <span className="material-symbols-outlined">play_arrow</span>}
                {loading ? 'Starting...' : 'Start Interview'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-grow flex flex-col bg-stone-900/60 backdrop-blur-md rounded-[2rem] border border-stone-800 shadow-xl overflow-hidden min-h-[400px]">
            <div className="flex-grow overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-stone-700">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl p-4 ${
                    msg.role === 'user' 
                      ? 'bg-amber-600 text-white rounded-tr-sm' 
                      : msg.role === 'system'
                        ? 'bg-red-500/20 text-red-200 border border-red-500/30'
                        : 'bg-stone-800 text-stone-200 rounded-tl-sm border border-stone-700'
                  }`}>
                    {msg.role === 'assistant' ? (
                      <ReactMarkdown
                        components={{
                          code({inline, className, children, ...props}) {
                            const match = /language-(\w+)/.exec(className || '')
                            return !inline && match ? (
                              <SyntaxHighlighter style={vscDarkPlus} language={match[1]} PreTag="div" className="rounded-lg my-2 text-sm" {...props}>
                                {String(children).replace(/\n$/, '')}
                              </SyntaxHighlighter>
                            ) : (
                              <code className="bg-stone-950 px-1.5 py-0.5 rounded text-amber-300 font-mono text-sm" {...props}>{children}</code>
                            )
                          },
                          p: ({children}) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
                          ul: ({children}) => <ul className="list-disc pl-5 mb-2 space-y-1">{children}</ul>,
                          ol: ({children}) => <ol className="list-decimal pl-5 mb-2 space-y-1">{children}</ol>,
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-stone-800 text-stone-400 rounded-2xl rounded-tl-sm border border-stone-700 p-4 flex gap-2 items-center">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-stone-950/50 border-t border-stone-800 shrink-0">
              <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Your answer..."
                  className="flex-grow bg-stone-900 border border-stone-700 rounded-xl px-4 py-3 text-stone-200 outline-none focus:border-amber-500 transition-colors"
                  disabled={loading}
                />
                <button 
                  type="submit" 
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-500 text-white rounded-xl px-6 font-bold transition-colors flex items-center justify-center shrink-0"
                >
                  <span className="material-symbols-outlined">send</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
