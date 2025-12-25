from typing import Dict, List
from fastapi import WebSocket

class ConnectionManager:
    def __init__(self):
        self.rooms: Dict[str, List[WebSocket]] = {}

    async def connect(self, room: str, websocket: WebSocket):
        await websocket.accept()
        if room not in self.rooms:
            self.rooms[room] = []
        self.rooms[room].append(websocket)

    def disconnect(self, room: str, websocket: WebSocket):
        if room in self.rooms:
            try:
                self.rooms[room].remove(websocket)
                if not self.rooms[room]:
                    del self.rooms[room]
            except ValueError:
                pass

    async def broadcast(self, room: str, message: dict):
        if room in self.rooms:
            disconnected = []
            for ws in self.rooms[room]:
                try:
                    await ws.send_json(message)
                except Exception:
                    disconnected.append(ws)
            
            # Remove disconnected websockets
            for ws in disconnected:
                self.disconnect(room, ws)
