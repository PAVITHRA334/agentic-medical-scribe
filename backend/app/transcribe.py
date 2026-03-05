# app/transcribe.py
import whisper

WHISPER_MODEL = "small"
model = whisper.load_model(WHISPER_MODEL)

def transcribe_audio(file_path: str, language: str = None) -> str:
    """
    Transcribe audio using Whisper.
    If language is provided, force transcription in that language.
    """
    try:
        opts = {}
        if language:
            opts["language"] = language

        result = model.transcribe(file_path, **opts)
        return result.get("text", "")
    except Exception as e:
        raise Exception(f"Whisper failed: {e}")
