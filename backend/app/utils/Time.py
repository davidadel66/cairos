from datetime import datetime
from zoneinfo import ZoneInfo


def est_to_utc(est_datetime: datetime) -> datetime:
    """Convert EST datetime to UTC datetime object."""
    est = est_datetime.replace(tzinfo=ZoneInfo("America/New_York"))
    utc = est.astimezone(ZoneInfo("UTC"))
    return utc


def est_to_utc_string(est_datetime: datetime) -> str:
    """Convert EST datetime to UTC string (for Square API calls)."""
    utc = est_to_utc(est_datetime)
    return utc.strftime(format="%Y-%m-%dT%H:%M:%S.000Z")


