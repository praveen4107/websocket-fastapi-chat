from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime
from app.database import Base

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True)
    room = Column(String, index=True)
    username = Column(String)
    content = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)
