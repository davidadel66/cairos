from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import payments, invoices, team


app = FastAPI(title="Cairos Restaurant Analytics API")
app.include_router(payments.router)
app.include_router(invoices.router)
app.include_router(team.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    return {"status": "healthy"}

