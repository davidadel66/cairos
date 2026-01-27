"""
Debug script to compare payments from database vs Square API for a given day.
Usage: python -m scripts.debug_payments 2026-01-23
"""

import sys
from datetime import datetime
from app.services.main import SquareClient
from app.db.session import SessionLocal
from app.models.payment import Payment
from app.utils.Time import est_to_utc

def debug_payments(date_str: str):
    # Parse the date
    date = datetime.strptime(date_str, "%Y-%m-%d")

    # Business hours in EST
    start_est = datetime(date.year, date.month, date.day, 9, 0, 0)
    end_est = datetime(date.year, date.month, date.day, 23, 0, 0)

    # Convert to UTC for queries
    start_utc = est_to_utc(start_est)
    end_utc = est_to_utc(end_est)

    print(f"\n{'='*60}")
    print(f"DEBUG PAYMENTS FOR: {date_str}")
    print(f"{'='*60}")
    print(f"\nEST Range: {start_est.strftime('%Y-%m-%d %H:%M:%S')} to {end_est.strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"UTC Range: {start_utc.strftime('%Y-%m-%d %H:%M:%S')} to {end_utc.strftime('%Y-%m-%d %H:%M:%S')}")

    # ========== DATABASE QUERY ==========
    print(f"\n{'='*60}")
    print("DATABASE RESULTS")
    print(f"{'='*60}")

    db = SessionLocal()
    db_payments = db.query(Payment).filter(
        Payment.created_at >= start_utc,
        Payment.created_at <= end_utc
    ).all()

    db_total_amount = sum(p.amount for p in db_payments)
    db_total_tips = sum(p.tip for p in db_payments)
    db_total_money = sum(p.total_money for p in db_payments)

    print(f"Count: {len(db_payments)}")
    print(f"Total Amount (gross): ${db_total_amount / 100:.2f}")
    print(f"Total Tips: ${db_total_tips / 100:.2f}")
    print(f"Total Money (collected): ${db_total_money / 100:.2f}")

    if db_payments:
        print(f"\nFirst 5 payments from DB:")
        for p in db_payments[:5]:
            print(f"  - {p.id[:20]}... | {p.created_at} | amount: ${p.amount/100:.2f} | tip: ${p.tip/100:.2f}")

    db.close()

    # ========== SQUARE API QUERY ==========
    print(f"\n{'='*60}")
    print("SQUARE API RESULTS")
    print(f"{'='*60}")

    square = SquareClient()
    api_payments = square.get_payments(
        begin_time=start_est.strftime("%Y-%m-%d %H:%M:%S"),
        end_time=end_est.strftime("%Y-%m-%d %H:%M:%S")
    )

    api_total_amount = sum(p.amount for p in api_payments)
    api_total_tips = sum(p.tip for p in api_payments)
    api_total_money = sum(p.total_money for p in api_payments)

    print(f"Count: {len(api_payments)}")
    print(f"Total Amount (gross): ${api_total_amount / 100:.2f}")
    print(f"Total Tips: ${api_total_tips / 100:.2f}")
    print(f"Total Money (collected): ${api_total_money / 100:.2f}")

    if api_payments:
        print(f"\nFirst 5 payments from Square API:")
        for p in api_payments[:5]:
            print(f"  - {p.id[:20]}... | {p.created_at} | amount: ${p.amount/100:.2f} | tip: ${p.tip/100:.2f}")

    # ========== COMPARISON ==========
    print(f"\n{'='*60}")
    print("COMPARISON")
    print(f"{'='*60}")

    print(f"Count difference: {len(db_payments) - len(api_payments)}")
    print(f"Amount difference: ${(db_total_amount - api_total_amount) / 100:.2f}")
    print(f"Tips difference: ${(db_total_tips - api_total_tips) / 100:.2f}")

    # Check for missing payments
    db_ids = {p.id for p in db_payments}
    api_ids = {p.id for p in api_payments}

    in_db_not_api = db_ids - api_ids
    in_api_not_db = api_ids - db_ids

    if in_db_not_api:
        print(f"\nIn DB but not in API ({len(in_db_not_api)}):")
        for pid in list(in_db_not_api)[:5]:
            print(f"  - {pid}")

    if in_api_not_db:
        print(f"\nIn API but not in DB ({len(in_api_not_db)}):")
        for pid in list(in_api_not_db)[:5]:
            print(f"  - {pid}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python -m scripts.debug_payments 2026-01-23")
        sys.exit(1)

    debug_payments(sys.argv[1])
