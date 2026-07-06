import { useState } from "react";
import api from "../api/axios";

export default function ResumeUpload({ onResult }) {
  const [file, setFile] = useState(null);
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!file) {
      setError("Please select a PDF resume to upload.");
      return;
    }
    if (jobDescription.trim().length < 20) {
      setError("Please paste a job description of at least 20 characters.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("jobTitle", jobTitle);
    formData.append("jobDescription", jobDescription);

    setLoading(true);
    try {
      const { data } = await api.post("/resume/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      onResult(data.analysis);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong analyzing your resume.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="upload-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Resume (PDF only, max 5MB)</label>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0])}
        />
        {file && <p className="file-picked">Selected: {file.name}</p>}
      </div>

      <div className="form-group">
        <label>Job Title (optional)</label>
        <input
          type="text"
          placeholder="e.g. Full Stack Developer"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Job Description</label>
        <textarea
          rows={8}
          placeholder="Paste the full job description here..."
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
        />
      </div>

      {error && <p className="form-error">{error}</p>}

      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? "Analyzing..." : "Analyze Match"}
      </button>
    </form>
  );
}
