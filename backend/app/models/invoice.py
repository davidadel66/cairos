from sqlalchemy import Column, String, Integer, Text, DateTime
from app.db.base import Base


class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(String, primary_key=True)
    created_at = Column(DateTime)
    location_id = Column(String)
    status = Column(String)
    invoice_number = Column(String)
    amount = Column(Integer)
    message = Column(Text)
    customer_id = Column(String)
    customer_first_name = Column(String)
    customer_last_name = Column(String)
    customer_email = Column(String)
    customer_phone = Column(String)


