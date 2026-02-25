from celery import Celery
import os
from dotenv import load_dotenv
from main import run_crew, SessionLocal, AnalysisRecord

load_dotenv()

# Setup Celery
celery_app = Celery(
    "financial_worker",
    broker=os.getenv("REDIS_URL", "redis://localhost:6379/0"),
    backend=os.getenv("REDIS_URL", "redis://localhost:6379/0")
)

@celery_app.task(name="process_financial_document")
def process_financial_document(file_id, file_path, query):
    """
    Bonus: Real-world Queue Worker implementation using Celery.
    This replaces the in-memory BackgroundTasks for massive scalability.
    """
    try:
        # 1. Run the AI Crew
        analysis_result = run_crew(query=query, file_path=file_path)
        
        # 2. Update Database
        db = SessionLocal()
        record = db.query(AnalysisRecord).filter(AnalysisRecord.id == file_id).first()
        if record:
            record.status = "completed"
            record.result = str(analysis_result)
            db.commit()
        db.close()
        
    except Exception as e:
        db = SessionLocal()
        record = db.query(AnalysisRecord).filter(AnalysisRecord.id == file_id).first()
        if record:
            record.status = "failed"
            record.result = str(e)
            db.commit()
        db.close()
    finally:
        # 3. Clean up the physical file
        if os.path.exists(file_path):
            os.remove(file_path)

# Instructions:
# To run this worker: celery -A celery_worker worker --loglevel=info
