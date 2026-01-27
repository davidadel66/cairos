import os
from datetime import datetime
from app.utils.Time import est_to_utc_string
from pprint import pprint
from square import Square
from typing import List
from square.environment import SquareEnvironment
from dotenv import load_dotenv
from app.schemas.types import TeamMember, Payment, Invoice

load_dotenv()


class SquareClient:
    def __init__(self):
        self.SQUARE_ACCESS_TOKEN = os.getenv('SQUARE_ACCESS_TOKEN')
        self.client = Square(
            environment=SquareEnvironment.PRODUCTION,
            token=self.SQUARE_ACCESS_TOKEN  
        )
    
    def get_members(self) -> List[TeamMember]:
        response = self.client.team_members.search()
        all_members = []
        for member in response.team_members:
            if member.status == 'INACTIVE':
                continue
            all_members.append(
                TeamMember(
                    id=member.id,
                    first_name=member.given_name or "",
                    last_name=member.family_name or "",
                    status=member.status,
                    wage=None,
                    email=member.email_address or "",
                    phone_number=member.phone_number or "",
                )
            )

        return all_members


    def get_payments(self, begin_time: str, end_time: str) -> List[Payment]:
        begin_dt = datetime.strptime(begin_time, "%Y-%m-%d %H:%M:%S")
        end_dt = datetime.strptime(end_time, "%Y-%m-%d %H:%M:%S")
        response = self.client.payments.list(
            begin_time=est_to_utc_string(begin_dt),
            end_time=est_to_utc_string(end_dt)
        )

        all_payments = []
        # sales = 0
        # tip = 0
        # gross = 0 
        for payment in response.items:
            if payment.status == 'COMPLETED':
                # if payment.amount_money:
                #     pprint(payment)
                #     sales += payment.total_money.amount
                #     if payment.tip_money:
                #         tip += payment.tip_money.amount
                #
                #     gross += payment.amount_money.amount
                all_payments.append(
                    Payment(
                        id=payment.id,
                        created_at=datetime.fromisoformat(payment.created_at.replace('Z', '+00:00')),
                        amount=payment.amount_money.amount if payment.amount_money else 0,
                        tip=payment.tip_money.amount if payment.tip_money else 0,
                        source_type=payment.source_type or "",
                        order_id=payment.order_id or "",
                        customer_id=payment.customer_id or "",
                        total_money=payment.total_money.amount if payment.total_money else 0,
                        location_id=payment.location_id or "",
                    )
                )

        # print(sales / 100)
        # print(tip / 100)
        # print(gross / 100)
        return all_payments

    def get_invoices(self, location_id: str = "G5FWKFARBCS0B") -> List[Invoice]:
        response = self.client.invoices.list(location_id=location_id)
        all_invoices = []

        for invoice in response:
            recipient = invoice.primary_recipient

            amount = 0
            if invoice.payment_requests:
                computed = invoice.payment_requests[0].computed_amount_money
                amount = computed.amount if computed else 0

            all_invoices.append(
                Invoice(
                    id=invoice.id,
                    created_at=datetime.fromisoformat(invoice.created_at.replace('Z', '+00:00')),
                    location_id=invoice.location_id,
                    status=invoice.status or "",
                    invoice_number=invoice.invoice_number or "",
                    amount=amount,
                    message=invoice.description or "",
                    customer_id=recipient.customer_id or "" if recipient else "",
                    customer_first_name=recipient.given_name or "" if recipient else "",
                    customer_last_name=recipient.family_name or "" if recipient else "",
                    customer_email=recipient.email_address or "" if recipient else "",
                    customer_phone=recipient.phone_number or "" if recipient else "",
                )
            )

        return all_invoices


client = SquareClient()
client.get_invoices()



