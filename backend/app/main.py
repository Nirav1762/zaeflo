from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import leadData, leadSources, leadStatuses, dashboardData, userDetail, automation

app = FastAPI(title="Zaeflo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(leadData.router)
app.include_router(leadSources.router)
app.include_router(leadStatuses.router)
app.include_router(dashboardData.router)
app.include_router(userDetail.router)
app.include_router(automation.router)


@app.get("/")
def root():
    return{"Message" : "Zaeflo API is functional"}