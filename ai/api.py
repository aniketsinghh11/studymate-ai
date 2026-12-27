from dotenv import load_dotenv
load_dotenv()
from fastapi import FastAPI
from pydantic import BaseModel
from ai.rag_pipeline import answer_question
import os
app = FastAPI()
from fastapi.middleware.cors import CORSMiddleware

allowed_origins = os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)
class QuestionRequest(BaseModel):
    question: str
    document: str | None = None

@app.get("/")
def home():
    return {
        "message": "StudyMate AI API is running"
    }

@app.post("/ask")
def ask_question(request: QuestionRequest):

    result = answer_question(
        request.question,
        request.document
    )
    return result

class ChunkData(BaseModel):
    text: str
    page: int
    chunk: int
    document: str

class EmbedRequest(BaseModel):
    chunks: list[ChunkData]

@app.post("/embed")
def embed_chunks(request: EmbedRequest):
    from ai.ingestion import ingest_chunks

    chunks_list = [chunk.dict() for chunk in request.chunks]
    stored_count = ingest_chunks(chunks_list)

    return {
        "stored": stored_count
    }