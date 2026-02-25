import os
# Workaround for CrewAI's internal validation check
os.environ["OPENAI_API_KEY"] = "sk-placeholder"

import uuid
import datetime
from fastapi import FastAPI, File, UploadFile, Form, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from sqlalchemy import Column, Integer, String, Text, DateTime, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

from crewai import Crew, Process
from agents import financial_analyst, investment_advisor
from task import analyze_financial_document, strategic_advisory_task

load_dotenv()

# Database Setup
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./financial_analysis.db")
Base = declarative_base()
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class AnalysisRecord(Base):
    __tablename__ = "analysis_results"
    id = Column(String, primary_key=True, index=True)
    filename = Column(String)
    query = Column(String)
    status = Column(String)
    result = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Professional Financial Document Analyzer")

# Add CORS Middleware to allow frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalysisStatus(BaseModel):
    id: str
    status: str
    filename: str
    query: str
    result: Optional[str] = None

def run_crew(query: str, file_path: str):
    """Executes the CrewAI process for financial analysis"""
    financial_crew = Crew(
        agents=[financial_analyst, investment_advisor],
        tasks=[analyze_financial_document, strategic_advisory_task],
        process=Process.sequential,
        verbose=True
    )
    
    # We pass file_path and query to the tasks via the kickoff inputs
    result = financial_crew.kickoff(inputs={'query': query, 'file_path': file_path})
    return result

@app.get("/")
async def root():
    return {"message": "Financial Document Analyzer API is active", "docs": "/docs"}

@app.post("/analyze", response_model=AnalysisStatus)
async def analyze_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    query: str = Form(default="Perform a comprehensive analysis of this financial document")
):
    """Uploads a PDF and triggers an asynchronous financial analysis"""
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    file_id = str(uuid.uuid4())
    os.makedirs("data", exist_ok=True)
    file_path = f"data/{file_id}_{file.filename}"
    
    # Save file
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    # Create DB record
    db = SessionLocal()
    record = AnalysisRecord(
        id=file_id,
        filename=file.filename,
        query=query,
        status="processing"
    )
    db.add(record)
    db.commit()
    db.close()

    # Define background task for crew execution
    def process_document_task(fid, fpath, q):
        try:
            print(f"🚀 Starting analysis for {fid}...")
            analysis_result = run_crew(query=q, file_path=fpath)
            
            # Update DB with result
            db = SessionLocal()
            db_record = db.query(AnalysisRecord).filter(AnalysisRecord.id == fid).first()
            if db_record:
                db_record.status = "completed"
                # Extract the raw text result from CrewOutput
                db_record.result = getattr(analysis_result, 'raw', str(analysis_result))
                db.commit()
                print(f"✅ Analysis {fid} completed successfully and saved to DB.")
            db.close()
        except Exception as e:
            print(f"❌ Analysis {fid} failed: {str(e)}")
            db = SessionLocal()
            db_record = db.query(AnalysisRecord).filter(AnalysisRecord.id == fid).first()
            if db_record:
                db_record.status = "failed"
                db_record.result = str(e)
                db.commit()
            db.close()
        finally:
            # Cleanup file - using retry logic for Windows file locking issues
            import time
            if os.path.exists(fpath):
                for _ in range(5):
                    try:
                        os.remove(fpath)
                        break
                    except PermissionError:
                        time.sleep(1)
                    except Exception:
                        break

    background_tasks.add_task(process_document_task, file_id, file_path, query)

    return AnalysisStatus(id=file_id, status="processing", filename=file.filename, query=query)

@app.get("/results/{analysis_id}", response_model=AnalysisStatus)
async def get_results(analysis_id: str):
    """Fetches the result of a specific analysis"""
    db = SessionLocal()
    record = db.query(AnalysisRecord).filter(AnalysisRecord.id == analysis_id).first()
    db.close()
    
    if not record:
        raise HTTPException(status_code=404, detail="Analysis ID not found")
    
    return AnalysisStatus(
        id=record.id,
        status=record.status,
        filename=record.filename,
        query=record.query,
        result=record.result
    )

@app.get("/results", response_model=List[AnalysisStatus])
async def list_all_results():
    """Lists all historical analysis results"""
    db = SessionLocal()
    records = db.query(AnalysisRecord).order_by(AnalysisRecord.created_at.desc()).all()
    db.close()
    
    return [
        AnalysisStatus(
            id=r.id,
            status=r.status,
            filename=r.filename,
            query=r.query,
            result=r.result
        ) for r in records
    ]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)