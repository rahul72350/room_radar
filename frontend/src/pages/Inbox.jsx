import { useState, useEffect, useRef } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { io } from 'socket.io-client'
import toast from 'react-hot-toast'
import { Send, User, MessageSquare } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default function Inbox() {
  const { user } = useAuth()
  const [threads, setThreads] = useState([])
  const [active, setActive]   = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText]       = useState('')
  const [loading, setLoading] = useState(true)
  const socketRef = useRef(null)
  const bottomRef = useRef(null)

  // Load inbox threads
  useEffect(() => {
    api.get('/messages/inbox').then(({ data }) => {
      setThreads(data.threads || [])
    }).finally(() => setLoading(false))
  }, [])

  // Socket setup
  useEffect(() => {
    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000')
    socketRef.current = socket
    socket.emit('register', user.id)
    socket.on('receive_message', (msg) => {
      setMessages(prev => [...prev, msg])
    })
    socket.on('message_sent', (msg) => {
      setMessages(prev => [...prev, msg])
    })
    return () => socket.disconnect()
  }, [user.id])

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const openThread = async (thread) => {
    setActive(thread)
    try {
      const { data } = await api.get('/messages/thread', {
        params: { other_user_id: thread.other_user_id, listing_id: thread.listing_id }
      })
      setMessages(data.messages || [])
      // Mark thread as read in UI
      setThreads(prev => prev.map(t => t.other_user_id === thread.other_user_id ? {...t, is_read: true} : t))
    } catch { toast.error('Failed to load messages') }
  }

  const send = async () => {
    if (!text.trim() || !active) return
    socketRef.current?.emit('send_message', {
      sender_id: user.id,
      receiver_id: active.other_user_id,
      listing_id: active.listing_id,
      body: text.trim()
    })
    setText('')
  }

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-5 flex items-center gap-2">
        <MessageSquare size={24} className="text-primary-600"/>Inbox
      </h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden" style={{height:'70vh'}}>
        <div className="grid grid-cols-3 h-full">
          {/* Thread List */}
          <div className="border-r border-gray-100 overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-3">
                {[...Array(4)].map((_,i) => <div key={i} className="animate-pulse flex gap-3"><div className="w-10 h-10 rounded-full bg-gray-200"/><div className="flex-1 space-y-2"><div className="h-3 bg-gray-200 rounded w-3/4"/><div className="h-2 bg-gray-200 rounded w-1/2"/></div></div>)}
              </div>
            ) : threads.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 p-4">
                <MessageSquare size={32} className="mb-2"/>
                <p className="text-sm text-center">No messages yet</p>
              </div>
            ) : threads.map(t => (
              <button key={`${t.other_user_id}-${t.listing_id}`}
                onClick={() => openThread(t)}
                className={`w-full flex items-start gap-3 p-4 hover:bg-gray-50 transition-all text-left border-b border-gray-50
                  ${active?.other_user_id === t.other_user_id ? 'bg-primary-50 border-l-2 border-l-primary-500' : ''}`}>
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                  <User size={18} className="text-primary-600"/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-semibold text-gray-900 truncate">{t.other_user_name}</span>
                    {!t.is_read && t.sender_id !== user.id && <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0"/>}
                  </div>
                  {t.listing_title && <p className="text-xs text-primary-500 truncate mb-0.5">{t.listing_title}</p>}
                  <p className="text-xs text-gray-500 truncate">{t.body}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDistanceToNow(new Date(t.sent_at), { addSuffix: true })}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Chat Window */}
          <div className="col-span-2 flex flex-col">
            {!active ? (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                <MessageSquare size={40} className="mb-3"/>
                <p className="font-medium">Select a conversation</p>
                <p className="text-sm mt-1">Pick a thread from the left</p>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <User size={18} className="text-primary-600"/>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{active.other_user_name}</p>
                    {active.listing_title && <p className="text-xs text-gray-400">{active.listing_title}</p>}
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((m, i) => {
                    const mine = m.sender_id === user.id
                    return (
                      <div key={m.id || i} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-sm px-4 py-2.5 rounded-2xl text-sm
                          ${mine ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-gray-100 text-gray-800 rounded-bl-sm'}`}>
                          <p>{m.body}</p>
                          <p className={`text-xs mt-1 ${mine ? 'text-primary-200' : 'text-gray-400'}`}>
                            {formatDistanceToNow(new Date(m.sent_at), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                  <div ref={bottomRef}/>
                </div>

                {/* Input */}
                <div className="p-4 border-t border-gray-100 flex gap-2">
                  <input value={text} onChange={e => setText(e.target.value)} onKeyDown={handleKey}
                    placeholder="Type a message... (Enter to send)"
                    className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"/>
                  <button onClick={send} disabled={!text.trim()}
                    className="w-10 h-10 bg-primary-600 hover:bg-primary-700 text-white rounded-xl flex items-center justify-center transition-all disabled:opacity-50">
                    <Send size={16}/>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}