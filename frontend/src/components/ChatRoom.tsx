import { useEffect, useState, useRef } from "react"

interface Msg {
  type?: string
  username: string
  content: string
  timestamp: string
}

interface ChatRoomProps {
  username: string
  room: string
  onLeave: () => void
}

export default function ChatRoom({ username, room, onLeave }: ChatRoomProps) {
  const [messages, setMessages] = useState<Msg[]>([])
  const [text, setText] = useState("")
  const [isConnected, setIsConnected] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Fetch previous messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await fetch(`/api/rooms/${room}/messages`)
        if (response.ok) {
          const data = await response.json()
          setMessages(data)
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error)
      }
    }
    fetchMessages()
  }, [room])

  // WebSocket connection
  useEffect(() => {
    const wsBaseUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000'
    const ws = new WebSocket(`${wsBaseUrl}/ws/${room}/${username}`)
    wsRef.current = ws

    ws.onopen = () => {
      setIsConnected(true)
    }

    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data)
      setMessages((prev) => [...prev, msg])
    }

    ws.onerror = (error) => {
      console.error("WebSocket error:", error)
    }

    ws.onclose = () => {
      setIsConnected(false)
    }

    return () => {
      ws.close()
    }
  }, [room, username])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const send = () => {
    if (text.trim() && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(text.trim())
      setText("")
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-900">
      {/* Header */}
      <div className="bg-gray-800 p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">{room}</h2>
            <p className="text-sm text-white/70">
              {isConnected ? (
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Connected as {username}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-400 rounded-full"></span>
                  Connecting...
                </span>
              )}
            </p>
          </div>
          <button
            onClick={onLeave}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            Leave Room
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-900">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${
                m.username === username ? "justify-end" : "justify-start"
              }`}
            >
              {m.type === "system" ? (
                <div className="w-full flex justify-center">
                  <div className="bg-transparent px-4 py-2 text-white/60 text-sm text-center">
                    {m.content}
                  </div>
                </div>
              ) : (
                <div
                  className={`max-w-md lg:max-w-lg px-4 py-2 rounded-2xl ${
                    m.username === username
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-700 text-white"
                  }`}
                >
                  {m.username !== username && (
                    <div className="font-semibold text-sm mb-1">{m.username}</div>
                  )}
                  <div className="text-sm whitespace-pre-wrap break-words">{m.content}</div>
                  <div
                    className={`text-xs mt-1 ${
                      m.username === username ? "text-white/70" : "text-white/60"
                    }`}
                  >
                    {formatTime(m.timestamp)}
                  </div>
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-gray-800 p-4">
        <div className="max-w-4xl mx-auto flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            disabled={!isConnected}
            className="flex-1 px-4 py-3 bg-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            onClick={send}
            disabled={!isConnected || !text.trim()}
            className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
