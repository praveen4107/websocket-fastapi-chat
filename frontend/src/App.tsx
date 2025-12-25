import { useState } from "react"
import JoinRoom from "./components/JoinRoom"
import ChatRoom from "./components/ChatRoom"

interface User {
  username: string
  room: string
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)

  if (!user) {
    return <JoinRoom onJoin={(username, room) => setUser({ username, room })} />
  }

  return <ChatRoom username={user.username} room={user.room} onLeave={() => setUser(null)} />
}
