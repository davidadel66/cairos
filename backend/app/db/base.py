from sqlalchemy.orm import declarative_base, declared_attr
from sqlalchemy import Column, DateTime
from datetime import datetime

class CustomBase:
    @declared_attr
    def __tablename__(cls):
        return cls.__name__.lower() + "s"


    updated_at = Column(DateTime, onupdate=datetime.utcnow)

Base = declarative_base(cls=CustomBase)
