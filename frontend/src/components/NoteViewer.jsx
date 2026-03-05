import React from 'react';

export default function NoteViewer({ note }) {
  if (!note) return null;
  return (
    <div>
      <h3>SOAP Notes</h3>
      <p><strong>Subjective:</strong> {note.subjective}</p>
      <p><strong>Objective:</strong> {note.objective}</p>
      <p><strong>Assessment:</strong> {note.assessment}</p>
      <p><strong>Plan:</strong> {note.plan}</p>
    </div>
  );
}
