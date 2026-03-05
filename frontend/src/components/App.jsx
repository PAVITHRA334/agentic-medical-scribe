import React, { useState, useRef } from "react";
import axios from "axios";

function App() {
  const [recording, setRecording] = useState(false);
  const [soap, setSoap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("en");

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyzerRef = useRef(null);
  const dataArrayRef = useRef(null);
  const animationRef = useRef(null);

  const drawWaveform = () => {
    if (!canvasRef.current || !analyzerRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const analyzer = analyzerRef.current;
    analyzer.getByteTimeDomainData(dataArrayRef.current);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 2;
    ctx.strokeStyle = darkMode ? "#74c0fc" : "#1971c2";

    ctx.beginPath();
    let sliceWidth = canvas.width / analyzer.fftSize;
    let x = 0;

    for (let i = 0; i < analyzer.fftSize; i++) {
      let v = dataArrayRef.current[i] / 128.0;
      let y = (v * canvas.height) / 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      x += sliceWidth;
    }
    ctx.stroke();
    animationRef.current = requestAnimationFrame(drawWaveform);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContextRef.current.createMediaStreamSource(stream);

      analyzerRef.current = audioContextRef.current.createAnalyser();
      analyzerRef.current.fftSize = 2048;
      dataArrayRef.current = new Uint8Array(analyzerRef.current.fftSize);
      source.connect(analyzerRef.current);
      drawWaveform();

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        cancelAnimationFrame(animationRef.current);
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        uploadToBackend(audioBlob, "recorded_audio.wav");
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (err) {
      console.error("Recording failed:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) uploadToBackend(file, file.name);
  };

  const uploadToBackend = async (audioBlob, fileName) => {
    setLoading(true);
    setSoap(null);

    const formData = new FormData();
    formData.append("audio", audioBlob, fileName);
    formData.append("language", selectedLanguage); // pass selected language

    try {
      const res = await axios.post("http://127.0.0.1:8000/scribe/", formData);
      setSoap(res.data);
    } catch (err) {
      console.error("Upload failed:", err);
    }

    setLoading(false);
  };

  return (
    <>
      <style>{`
        body { background: ${darkMode ? "#0d1117" : "#f3f6fb"}; color: ${darkMode ? "#e6e6e6" : "#1a1a1a"}; font-family: Inter, sans-serif; transition: 0.25s ease; }
        .container { max-width: 1300px; margin: 30px auto; padding: 20px; }
        .top-card { background: ${darkMode ? "#161b22" : "#ffffff"}; padding: 25px; border-radius: 14px; box-shadow: 0 6px 18px rgba(0,0,0,0.1); margin-bottom: 28px; }
        .title { font-size: 28px; font-weight: 700; text-align: center; }
        .toggle { float: right; padding: 8px 16px; border-radius: 12px; background: ${darkMode ? "#1f2937" : "#eceff3"}; cursor: pointer; }
        .record-btn { width: 100%; padding: 16px; background: #1971c2; color: white; font-size: 18px; border-radius: 14px; border: none; margin-top: 20px; cursor: pointer; }
        .upload-box { margin-top: 16px; padding: 18px; border-radius: 14px; background: ${darkMode ? "#111" : "#f1f3f5"}; }
        canvas { width: 100%; height: 120px; border-radius: 14px; margin-top: 20px; }
        .spinner { width: 55px; height: 55px; border-radius: 50%; border: 6px solid #ccc; border-top-color: #1971c2; animation: spin 0.7s linear infinite; margin: 20px auto; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-top: 30px; }
        @media(max-width: 900px) { .grid { grid-template-columns: 1fr; } }
        .box { background: ${darkMode ? "#161b22" : "#ffffff"}; padding: 20px; border-radius: 14px; border: 1px solid ${darkMode ? "#30363d" : "#e1e4e8"}; box-shadow: 0 4px 14px rgba(0,0,0,0.05); }
        .section-title { font-size: 22px; font-weight: 600; margin-bottom: 12px; }
        .soap-section { margin-bottom: 18px; }
        .soap-section h3 { margin: 0 0 5px 0; font-size: 17px; color: #1971c2; }
        .soap-section p { margin: 0; line-height: 1.55; }
      `}</style>

      <div className="container">

        <div className="toggle" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
        </div>

        <div className="top-card">
          <div className="title">AI Medical Scribe • SOAP Generator</div>

          {/* Language Selector */}
          <div style={{ margin: "16px 0" }}>
            <label><strong>Select Language: </strong></label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              style={{ padding: "8px", borderRadius: "8px" }}
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="hi">Hindi</option>
              <option value="zh">Chinese</option>
              {/* Add more languages as needed */}
            </select>
          </div>

          <button className="record-btn" onClick={recording ? stopRecording : startRecording}>
            {recording ? "⏹ Stop Recording" : "🎙 Start Recording"}
          </button>

          {recording && <canvas ref={canvasRef} width={700} height={120}></canvas>}

          <div className="upload-box">
            <strong>Upload Audio File:</strong>
            <input type="file" accept="audio/*" onChange={handleFileUpload} />
          </div>

          {loading && <div className="spinner"></div>}
        </div>

        {/* SIDE BY SIDE UI */}
        {soap && (
          <div className="grid">
            <div className="box">
              <div className="section-title">Transcript</div>
              <p>{soap.transcript}</p>
            </div>

            <div className="box">
              <div className="section-title">SOAP Notes</div>

              <div className="soap-section">
                <h3>S — Subjective</h3>
                <p>{soap.Subjective}</p>
              </div>

              <div className="soap-section">
                <h3>O — Objective</h3>
                <p>{soap.Objective}</p>
              </div>

              <div className="soap-section">
                <h3>A — Assessment</h3>
                <p>{soap.Assessment}</p>
              </div>

              <div className="soap-section">
                <h3>P — Plan</h3>
                <p>{soap.Plan}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default App;
