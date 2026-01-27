from pydantic import BaseModel
from datetime import datetime
from typing import Literal, Optional


class TeamMember(BaseModel):
    id: str
    first_name: str
    last_name: str
    status: Literal["ACTIVE", "INACTIVE"]
    wage: Optional[float]
    email: str
    phone_number: str

class Customer(BaseModel):
    customer_id: Optional[str] = ""
    first_name: Optional[str] = ""
    last_name: Optional[str] = ""
    email_address: Optional[str] = ""
    phone_number: Optional[str] = ""


class Invoice(BaseModel):
    id: str
    created_at: datetime
    location_id: str
    status: str
    invoice_number: str
    amount: int
    message: str
    customer_id: Optional[str] = ""
    customer_first_name: Optional[str] = ""
    customer_last_name: Optional[str] = ""
    customer_email: Optional[str] = ""
    customer_phone: Optional[str] = ""





class Payment(BaseModel):
    id: str
    created_at: datetime
    amount: int
    tip: int
    source_type: str
    order_id: str
    customer_id: str
    total_money: int
    location_id: str
    


