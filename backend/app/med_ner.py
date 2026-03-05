"""Med7 / scispaCy example utilities for medical NER and deterministic extraction.

This file contains helper functions to:
- load scispaCy / medspacy models
- extract medications, dosages, vitals, and symptoms

Notes:
- Installing scispaCy/medspacy models can be heavy. Prefer running in a virtualenv or Docker.
- Example install commands:
  pip install scispacy
  pip install https://s3-us-west-2.amazonaws.com/ai2-s2-scispacy/releases/en_core_sci_sm-0.5.0.tar.gz
  pip install medspacy
  pip install med7  # if available

The functions below gracefully fallback if models are not installed.
"""
from typing import Dict, Any, List
import re

def load_med_models():
    try:
        import spacy
        # Try medspacy / med7 if available
        try:
            nlp = spacy.load("en_core_sci_sm")
        except Exception:
            try:
                nlp = spacy.load("en_core_web_sm")
            except Exception:
                nlp = None
        return nlp
    except Exception:
        return None

def extract_with_spacy(text: str) -> Dict[str, Any]:
    nlp = load_med_models()
    if nlp is None:
        return {"note": "spacy not installed", "text": text}
    doc = nlp(text)
    ents = []
    for ent in doc.ents:
        ents.append({"text": ent.text, "label": ent.label_})
    # naive medication extraction using regex
    meds = []
    for m in re.finditer(r"([A-Z][a-z0-9]+)\s+(\d+\.?\d*\s*(mg|mcg|g|units)?)", text):
        meds.append({"name": m.group(1), "dose": m.group(2)})
    # vitals detection simple regex
    vitals = {}
    bp = re.search(r"\b(\d{2,3}/\d{2,3})\b", text)
    if bp:
        vitals['bp'] = bp.group(1)
    hr = re.search(r"\b(heart rate|hr|bpm)[:\s]*(\d{2,3})\b", text, flags=re.I)
    if hr:
        vitals['hr'] = hr.group(2)
    temp = re.search(r"\b(\d{2}\.\d|\d{2})\s*(C|F)\b", text)
    if temp:
        vitals['temp'] = temp.group(0)
    return {"ents": ents, "medications": meds, "vitals": vitals}
