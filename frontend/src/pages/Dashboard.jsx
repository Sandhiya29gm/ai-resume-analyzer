import { useEffect, useState } from "react";
import api from "../api/axios";
import ResumeUpload from "../components/ResumeUpload";
import MatchResult from "../components/MatchResult";

export default function Dashboard() {
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const { data } = await api.get("/resume/history");
      setHistory(data.analyses);
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleResult = (analysis) => {
    setResult(analysis);
    loadHistory();
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/resume/history/${id}`);
      setHistory((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-grid">
        <div className="dashboard-col">
          <h2 className="section-title">Analyze a new match</h2>
          <ResumeUpload onResult={handleResult} />
          {result && (
            <div className="latest-result">
              <MatchResult result={result} />
            </div>
          )}
        </div>

        <div className="dashboard-col">
          <h2 className="section-title">Past analyses</h2>
          {historyLoading && <p className="empty-note">Loading history...</p>}
          {!historyLoading && history.length === 0 && (
            <p className="empty-note">No analyses yet. Run your first one on the left!</p>
          )}
          <div className="history-list">
            {history.map((item) => (
              <div key={item._id} className="history-item">
                <div>
                  <p className="history-title">{item.jobTitle}</p>
                  <p className="history-meta">
                    {item.resumeFileName} · {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="history-actions">
                  <span
                    className="history-score"
                    style={{
                      color:
                        item.matchScore >= 80
                          ? "var(--good)"
                          : item.matchScore >= 50
                          ? "var(--warn)"
                          : "var(--bad)"
                    }}
                  >
                    {item.matchScore}%
                  </span>
                  <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(item._id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
