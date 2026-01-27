from sqlalchemy import Column, String, Integer
from app.db.base import Base


class Member(Base):
    __tablename__ = "members"

    id = Column(String, primary_key=True)
    first_name = Column(String)
    last_name = Column(String)
    status = Column(String)
    wage = Column(Integer)
    email = Column(String)
    phone_number = Column(String)


