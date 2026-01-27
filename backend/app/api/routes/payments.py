from fastapi import APIRouter, Depends, Query
from datetime import datetime
from sqlalchemy.orm import Session
from app.utils.Time import est_to_utc
from sqlalchemy import func
from typing import List, Optional
from app.db.session import SessionLocal
from app.models.payment import Payment
from app.schemas.types import Payment as PaymentSchema
from app.api.dependencies import get_db, DateFilter


router = APIRouter(prefix="/payments", tags=["payments"])

@router.get("/", response_model=List[PaymentSchema])
def get_payments(
    db: Session = Depends(get_db),
    dates: DateFilter = Depends(),
):
    query = db.query(Payment)

    if dates.start_utc and dates.end_utc:
        query = query.filter(
            Payment.created_at >= dates.start_utc,
            Payment.created_at <= dates.end_utc
        )

    return query.all()


@router.get("/summary")
def get_payment_summary(
        db: Session = Depends(get_db),
        dates: DateFilter = Depends()
):
    query = db.query(
        func.count(Payment.id).label("count"),
        func.sum(Payment.amount).label("gross_amount"),
        func.sum(Payment.tip).label("credit_card_tips")
    )

    if dates.start_utc and dates.end_utc:
        query = query.filter(
            Payment.created_at >= dates.start_utc,
            Payment.created_at <= dates.end_utc
        )

    result = query.first()

    return {
        "count": result.count or 0,
        "gross_amount": result.gross_amount or 0,
        "credit_card_tips": result.credit_card_tips or 0
    }


