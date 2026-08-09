from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.lessons import router as lessons_router

app = FastAPI(title="Kids AI Workshop API", version="0.1.0")

app.include_router(lessons_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"ok": True}
