from app.api.dependencies import get_db, DateFilter
from fastapi import APIRouter, Depends, Query
from app.schemas.types import Invoice as InvoiceSchema
from app.models.invoice import Invoice
from sqlalchemy.orm import Session
from typing import List, Optional

router = APIRouter(prefix="/invoices", tags=["invoices"])

@router.get('/', response_model=List[InvoiceSchema])
def get_invoices(
    db: Session = Depends(get_db),
    dates: DateFilter = Depends(),
    min_amount: Optional[int] = Query(None)
    
):
    query = db.query(Invoice)

    if dates.start_utc and dates.end_utc:
        query = query.filter(
            Invoice.created_at >= dates.start_utc,
            Invoice.created_at <= dates.end_utc
        )

    if min_amount:
        query = query.filter(Invoice.amount >= min_amount)

    return query.all()







