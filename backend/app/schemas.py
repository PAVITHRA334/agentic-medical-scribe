from pydantic import BaseModel

class SOAPNoteSchema(BaseModel):
    transcript: str
    subjective: str
    objective: str
    assessment: str
    plan: str
