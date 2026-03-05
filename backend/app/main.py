# app/main.py
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
import tempfile, shutil
from app.transcribe import transcribe_audio
from app.agents import generate_soap

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/scribe/")
async def scribe(
    audio: UploadFile = File(...),
    language: str = Form("en"),      # Whisper language code, e.g., "en", "hi"
    language_name: str = Form("English")  # Human readable language for SOAP note
):
    # Save uploaded audio to temporary file
    try:
        suffix = "." + audio.filename.split(".")[-1]
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            shutil.copyfileobj(audio.file, tmp)
            audio_path = tmp.name
    except Exception as e:
        return {"error": f"Failed saving file: {e}"}

    # Transcribe audio
    try:
        transcript = transcribe_audio(audio_path, language=language)
    except Exception as e:
        return {"error": f"Transcription failed: {e}"}

    # Generate SOAP note
    try:
        soap_dict = generate_soap(transcript, language_name=language_name)
    except Exception as e:
        return {"error": f"SOAP generation failed: {e}"}

    return {
        "transcript": transcript,
        "Subjective": soap_dict.get("Subjective", ""),
        "Objective": soap_dict.get("Objective", ""),
        "Assessment": soap_dict.get("Assessment", ""),
        "Plan": soap_dict.get("Plan", "")
    }
