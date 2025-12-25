from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, SessionLocal, Base
from app.models import Message
from app.websocket_manager import ConnectionManager
from app.schemas import MessageOut
from datetime import datetime
from sqlalchemy.orm import Session
from typing import List

Base.metadata.create_all(bind=engine)

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

manager = ConnectionManager()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/api/rooms/{room}/messages", response_model=List[MessageOut])
async def get_messages(room: str, db: Session = Depends(get_db)):
    """Get all messages for a room"""
    messages = db.query(Message).filter(Message.room == room).order_by(Message.timestamp.asc()).all()
    return messages

@app.websocket("/ws/{room}/{username}")
async def chat_ws(websocket: WebSocket, room: str, username: str):
    await manager.connect(room, websocket)
    db = SessionLocal()

    try:
        # Broadcast join message to everyone in the room
        await manager.broadcast(room, {
            "type": "system",
            "content": f"{username} joined the room",
            "timestamp": datetime.utcnow().isoformat()
        })

        while True:
            data = await websocket.receive_text()

            if not data.strip():
                continue

            msg = Message(
                room=room,
                username=username,
                content=data,
                timestamp=datetime.utcnow()
            )
            db.add(msg)
            db.commit()
            db.refresh(msg)

            await manager.broadcast(room, {
                "type": "message",
                "username": username,
                "content": data,
                "timestamp": msg.timestamp.isoformat()
            })

    except WebSocketDisconnect:
        manager.disconnect(room, websocket)
        await manager.broadcast(room, {
            "type": "system",
            "content": f"{username} left the room",
            "timestamp": datetime.utcnow().isoformat()
        })
    finally:
        db.close()
