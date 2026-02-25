import React, { useEffect, useState } from "react";
import "./HistoryDrawer.css";

const HistoryDrawer = ({ isOpen, onClose }) => {
  const [history, setHistory] = useState([]);
  const [isMaximized, setIsMaximized] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
  if (!isOpen) return;

  const userId = localStorage.getItem("user_id");
  if (!userId) return;

  fetch(`http://localhost:5000/history/${userId}`)
    .then(res => res.json())
    .then(data => setHistory(data))
    .catch(err => console.error(err));
}, [isOpen]);

  const getDayLabel = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString("en-IN");
  };

  return (
    <>
      {/* BACKDROP */}
            {isOpen && (
        <div
        className="drawer-backdrop"onClick={() => {setIsMaximized(false); onClose();}}
        />
        )}


      <div
        className={`history-drawer ${isOpen ? "open" : ""} ${
          isMaximized ? "maximized" : ""
        }`}
      >
        <div className="drawer-header">
          <h3 className="drawer-title">Meeting History</h3>
          <input
          type="text"
          placeholder="Search meetings..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="history-search"
        />

          <div className="drawer-actions">
            <button
              className="icon-btn"
              onClick={() => setIsMaximized(!isMaximized)}
              title={isMaximized ? "Minimize" : "Maximize"}
            >
              {isMaximized ? "🗗" : "🗖"}
            </button>

            <button
            className="icon-btn"
            onClick={() => {setIsMaximized(false);onClose(); }}>✕
            </button>
          </div>
        </div>

        <div className="drawer-content">
          {history.length === 0 ? (
            <p>No meetings found.</p>
          ) : (
          history.filter(item => {const summaryText = Array.isArray(item.summary)? item.summary.join(" "): item.summary || "";
          return summaryText
          .toLowerCase().includes(searchQuery.toLowerCase());}).map((item, index) => (
              <div key={index} className="history-card">
                <h4 className="meeting-title">{item.title}</h4>
                <p className="meeting-date">{getDayLabel(item.created_at)}</p>
                <p className="meeting-summary">{item.summary}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default HistoryDrawer;
