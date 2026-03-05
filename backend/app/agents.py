# app/agents.py
import os
import json
import re
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def generate_soap(transcript: str, language_name: str = "English") -> dict:
    """
    Generate SOAP note from transcript using LLM.
    The SOAP note will be in the same language as the transcript.
    """
    prompt = f"""
You are a professional medical scribe. Convert the following transcript into a clinically realistic SOAP note.

RULES:
- ALWAYS fill Subjective, Objective, Assessment, and Plan.
- Objective MUST include any vitals, physical exam findings, or observations inferred from the patient’s complaints.
- Do NOT insert generic default statements if no Objective is explicitly mentioned; infer realistic findings.
- Write in clear, concise clinical language.
- IMPORTANT: Write the SOAP note **entirely in {language_name}**, exactly matching the language of the transcript.
- Return ONLY valid JSON in this exact format:

{{
  "Subjective": "",
  "Objective": "",
  "Assessment": "",
  "Plan": ""
}}

Transcript:
\"\"\"{transcript}\"\"\"
"""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0
        )

        raw = response.choices[0].message.content
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if not match:
            raise ValueError("No JSON found in LLM response")

        soap = json.loads(match.group())

        # Ensure all fields exist
        for field in ["Subjective", "Objective", "Assessment", "Plan"]:
            if field not in soap or not soap[field].strip():
                soap[field] = "Not specified in transcript."

        return soap

    except Exception as e:
        return {"error": f"SOAP generation failed: {str(e)}"}
