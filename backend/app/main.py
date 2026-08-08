from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import businessType, countries, leads

app = FastAPI(title="Zaeflo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(businessType.router)
app.include_router(countries.router)
app.include_router(leads.router)


@app.get("/")
def root():
    return{"Message" : "Zaeflo API is functional"}