from sqlalchemy import Column, String, Integer, DateTime
from app.db.base import Base


class Payment(Base):
    __tablename__ = "payments"
    
    created_at = Column(DateTime)
    id = Column(String, primary_key=True)
    amount = Column(Integer)
    tip = Column(Integer)
    source_type = Column(String)
    order_id = Column(String)
    customer_id = Column(String)
    total_money = Column(Integer)
    location_id = Column(String)



