from fastapi import Query
from datetime import datetime
from typing import Optional
from app.db.session import SessionLocal
from app.utils.Time import est_to_utc


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class DateFilter:
    def __init__(
        self,
        start_time: Optional[str] = Query(None, description="EST format: YYYY-MM-DD 00:00:00"),
        end_time: Optional[str] = Query(None, description="EST format: YYYY-MM-DD 00:00:00")
    ):
        self.start_utc = None
        self.end_utc = None

        if start_time and end_time:
            self.start_utc= est_to_utc(datetime.strptime(start_time, "%Y-%m-%d %H:%M:%S"))
            self.end_utc = est_to_utc(datetime.strptime(end_time, "%Y-%m-%d %H:%M:%S"))
        

