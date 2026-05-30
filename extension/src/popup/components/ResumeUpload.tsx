import React, { useState } from "react";
import { Profile } from "../types";
import { getApiBaseUrl, saveResumeFile } from "../../utils/storage";

interface Props {
  onProfileParsed: (profile: Profile) => void;
}

const ResumeUpload: React.FC<Props> = ({ onProfileParsed }) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f && (f.type === "application/pdf" || f.name.endsWith(".docx") || f.name.endsWith(".doc") || f.type === "text/plain")) {
      setFile(f);
      setError("");
    } else {
      setError("Please upload a PDF, DOCX, or text file");
      setFile(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      const baseUrl = await getApiBaseUrl();
      const url = `${baseUrl}/api/parse-resume`;

      const response = await fetch(url, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ detail: "Upload failed" }));
        throw new Error(err.detail || "Upload failed");
      }

      const data = await response.json();

      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1];
        await saveResumeFile({
          name: file.name,
          type: file.type,
          base64,
        });
      };
      reader.readAsDataURL(file);

      onProfileParsed(data.profile);
    } catch (err: any) {
      setError(err.message || "Failed to parse resume");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-section">
      <div className="upload-icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <polyline points="9 15 12 12 15 15" />
        </svg>
      </div>
      <h2>Upload Your Resume</h2>
      <p className="upload-desc">
        Upload your PDF or DOCX resume. AI will extract your profile information.
      </p>

      <div className="file-input-wrapper">
        <input
          type="file"
          accept=".pdf,.docx,.doc,.txt"
          onChange={handleFileChange}
          id="resume-file"
          className="file-input"
        />
        <label htmlFor="resume-file" className="file-label">
          {file ? file.name : "Choose a file"}
        </label>
      </div>

      <button
        className="btn btn-primary upload-btn"
        onClick={handleUpload}
        disabled={!file || loading}
      >
        {loading ? "Parsing Resume..." : "Parse Resume with AI"}
      </button>

      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export default ResumeUpload;
