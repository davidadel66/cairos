from app.services.main import SquareClient
from app.db.session import engine, SessionLocal
from app.models.payment import Payment
from app.models.member import Member
from app.models.invoice import Invoice



START_DATE = "2026-01-10 09:00:00"
END_DATE = "2026-01-25 23:00:00"



class SyncSquare:
    def __init__(self):
        self.square = SquareClient()
        self.session = SessionLocal()


    def sync(self, fetch_func: callable, sql_model):
        response = fetch_func()
        if response:
            for item in response:
                db_obj = sql_model(**item.model_dump())
                self.session.merge(db_obj)

      
    def fetch_payments(self):
        payments = self.square.get_payments(
            begin_time=START_DATE,
            end_time=END_DATE
        )
        return payments

    def fetch_invoices(self):
        invoices = self.square.get_invoices()
        return invoices

    def fetch_members(self):
        members = self.square.get_members()
        return members

    def sync_all(self):
        for name, fetch_func, model in [
            ("payments", self.fetch_payments, Payment),
            ("invoices", self.fetch_invoices, Invoice),
            ("members", self.fetch_members, Member)
        ]:
            try:
                self.sync(fetch_func, model)
                print(f"Synced {name}")
            except Exception as e:
                print(f'Failed to sync {name}: {e}')
                continue

            self.session.commit()
            self.session.close()


if __name__ == "__main__":
    sync = SyncSquare()
    sync.sync_all()
