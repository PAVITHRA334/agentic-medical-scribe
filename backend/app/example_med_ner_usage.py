from med_ner import extract_with_spacy
text = "Patient reports chest pain for 2 days. BP 140/90. Started on Aspirin 75 mg daily and Metoprolol 50 mg."
print(extract_with_spacy(text))
