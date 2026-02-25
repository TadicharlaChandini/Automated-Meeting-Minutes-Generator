import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./UploadPage.css";
import HistoryDrawer from "./HistoryDrawer";

const UploadPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [uploadedFile, setUploadedFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [showHistory, setShowHistory] = useState(false);

  const handleChange = (e) => {
    if (e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const handleGenerate = async () => {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      alert("Please login first");
      navigate("/");
      return;
    }

    if (!uploadedFile) {
      alert("Please select an audio file");
      return;
    }

    setIsProcessing(true);

    const formData = new FormData();
    formData.append("audio", uploadedFile);
    formData.append("user_id", userId);

    try {
      const res = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        alert("Upload failed");
        setIsProcessing(false);
        return;
      }

      setResult(data);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Server error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="upload-page">
      {/* NAVBAR */}
      <nav className="upload-navbar">
        <div className="nav-brand">MOM.ai</div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            className="btn-history"
            onClick={() => setShowHistory(true)}
          >
            History
          </button>

          <button
            className="btn-logout"
            onClick={() => {
              localStorage.removeItem("user_id");
              navigate("/");
            }}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <div className="upload-container split-layout">
        {/* LEFT PANEL */}
        <HistoryDrawer
          isOpen={showHistory}
          onClose={() => setShowHistory(false)}
        />

        <div className="panel upload-panel">
          <h2>Upload Audio</h2>

          <div
            className="upload-zone"
            onClick={() => fileInputRef.current.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*,video/*"
              hidden
              onChange={handleChange}
            />

            {!uploadedFile ? (
              <>
                <p className="upload-text">Drag & Drop audio file here</p>
                <p className="upload-or">
                  or <span className="browse-link">Browse</span>
                </p>
              </>
            ) : (
              <p className="file-name">{uploadedFile.name}</p>
            )}
          </div>

          {uploadedFile && (
            <button className="btn-process" onClick={handleGenerate}>
              {isProcessing ? "Processing..." : "Generate MOM"}
            </button>
          )}
        </div>

        {/* RIGHT PANEL */}
        <div className="panel summary-panel">
          <div className="summary-header">
            <button
              className="btn-email"
              onClick={async () => {
                if (!result) {
                  alert("Generate MOM first");
                  return;
                }

                const toEmail = prompt("Enter recipient email");
                if (!toEmail) return;

                const res = await fetch("http://localhost:5000/send-email", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    to_email: toEmail,
                    title: "Meeting",
                    summary: result.summary,
                    action_items: result.action_items,
                    deadline: result.deadline 
                  }),
                });

                if (res.ok) {
                  alert("Email sent successfully!");
                } else {
                  alert("Failed to send email");
                }
              }}
            >
              Send Email
            </button>

            <button
            className="btn-calendar"
            onClick={() => {
              if (!result?.deadline) return;
              const date = new Date(result.deadline);
              const start = date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
              const url = `https://calendar.google.com/calendar/render?action=TEMPLATE
                &text=${encodeURIComponent(result.title)}
                &details=${encodeURIComponent(
                "Summary:\n" +(Array.isArray(result.summary)? result.summary.join("\n"): result.summary)
                )}
                &dates=${start}/${start}`;
                window.open(url, "_blank");
            }}>
            📅 Add to Google Calendar
          </button>
          </div>

          <div className="summary-content">
            <h2>{result?.title ?? "Minutes of Meeting"}</h2>

            {result ? (
              <div className="summary-sections">

                {/* SUMMARY */}
                <div className="summary-section">
                  <h3>
                    <span className="bullet blue"></span>Summary
                  </h3>

                  {Array.isArray(result.summary) ? (
                    result.summary.map((line, idx) => (
                      <p key={idx}>{line}</p>
                    ))
                  ) : (
                    <p>{result.summary}</p>
                  )}
                </div>

                {/* ACTION ITEMS */}
                                <div className="summary-section">
                  <h3>
                    <span className="bullet blue"></span>Action Items
                  </h3>
                  <ul>
                    {result.action_items.map((item, idx) => (
                      <li key={idx} style={{ marginBottom: "8px" }}>
                        {item.task}
                        <span
                          style={{
                            marginLeft: "10px",
                            padding: "3px 8px",
                            borderRadius: "12px",
                            fontSize: "12px",
                            color: "white",
                            backgroundColor:
                              item.priority === "High"
                                ? "#e74c3c"
                                : item.priority === "Medium"
                                ? "#f39c12"
                                : "#2ecc71"
                          }}
                        >
                          {item.priority}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 🔥 MEETING INSIGHTS */}
                <div className="summary-section">
                  <h3>
                    <span className="bullet blue"></span>Meeting Insights
                  </h3>
                  <ul>
                    <li>Total Decisions: {result.insights?.total_decisions}</li>
                    <li>Total Action Items: {result.insights?.total_action_items}</li>
                    <li>Deadlines Mentioned: {result.insights?.total_deadlines}</li>
                    <li>Risk Level: {result.insights?.risk_level}</li>
                    <li>Meeting Length (words): {result.insights?.meeting_length_words}</li>
                  </ul>
                </div>

              </div>
            ) : (
              <p className="no-summary">No summary generated yet</p>
            )}
          </div>

          {result && (
            <button
              className="btn-download"
              onClick={async () => {
                const res = await fetch("http://localhost:5000/download/pdf", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    summary: result.summary,
                    action_items: result.action_items,
                  }),
                });

                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);

                const a = document.createElement("a");
                a.href = url;
                a.download = "meeting_minutes.pdf";
                a.click();

                window.URL.revokeObjectURL(url);
              }}
            >
              Download (PDF)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadPage;