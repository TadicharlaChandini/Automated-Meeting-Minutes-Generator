import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      alert("Please login first");
      navigate("/");
      return;
    }

    fetch(`http://localhost:5000/history/${userId}`)
      .then(res => res.json())
      .then(data => {
        setHistory(data);
      })
      .catch(err => {
        console.error("History error:", err);
      });
  }, [navigate]);

  const getDayLabel = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    }

    if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }

    return date.toLocaleDateString("en-IN");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>My Meeting History</h2>

      {history.length === 0 ? (
        <p>No meetings found.</p>
      ) : (
        history
          .slice()
          .reverse()
          .map((item, index) => (
            <div
              key={index}
              style={{
                border: "1px solid #ccc",
                padding: "15px",
                marginBottom: "12px",
                borderRadius: "6px",
                background: "#fafafa"
              }}
            >
            <h4>{item.title}</h4>
            <p style={{ color: "#777" }}>{getDayLabel(item.date)}</p>


              <p>{item.summary}</p>
            </div>
          ))
      )}
    </div>
  );
};

export default HistoryPage;
