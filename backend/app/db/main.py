from app.db.base import Base
from app.db.session import engine
from app.models.payment import Payment
from app.models.invoice import Invoice
from app.models.member import Member

Base.metadata.create_all(bind=engine)
print("Tables created successfully")

