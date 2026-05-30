import React, { useState, useEffect } from "react";
import { getApiBaseUrl, setApiBaseUrl, getAiProvider, setAiProvider, clearProfile } from "../../utils/storage";

const SettingsPanel: React.FC = () => {
  const [apiUrl, setApiUrl] = useState("http://localhost:8000");
  const [provider, setProvider] = useState("openai");
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    getApiBaseUrl().then(setApiUrl);
    getAiProvider().then(setProvider);
  }, []);

  const handleSave = async () => {
    await setApiBaseUrl(apiUrl);
    await setAiProvider(provider);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleTestConnection = async () => {
    setStatus("Testing...");
    try {
      const res = await fetch(`${apiUrl}/health`);
      const data = await res.json();
      setStatus(`Connected! ${JSON.stringify(data)}`);
    } catch {
      setStatus("Connection failed. Check the URL and ensure backend is running.");
    }
  };

  const handleClearProfile = async () => {
    await clearProfile();
    setStatus("Profile cleared. Re-upload your resume.");
  };

  return (
    <div className="settings-panel">
      <h2>Settings</h2>

      <div className="edit-section">
        <h4>Backend API URL</h4>
        <input
          type="text"
          className="edit-input"
          value={apiUrl}
          onChange={(e) => setApiUrl(e.target.value)}
          placeholder="http://localhost:8000"
        />
        <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
          <button className="btn btn-primary btn-small" onClick={handleSave}>
            {saved ? "Saved!" : "Save"}
          </button>
          <button className="btn btn-secondary btn-small" onClick={handleTestConnection}>
            Test Connection
          </button>
        </div>
        {status && <div className="status-message">{status}</div>}
      </div>

      <div className="edit-section">
        <h4>AI Provider</h4>
        <select
          className="edit-input"
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
        >
          <option value="openai">OpenAI (GPT-4o)</option>
          <option value="deepseek">DeepSeek (deepseek-chat)</option>
        </select>
      </div>

      <div className="edit-section" style={{ marginTop: 24 }}>
        <h4>Danger Zone</h4>
        <button className="btn btn-danger" onClick={handleClearProfile}>
          Clear Profile Data
        </button>
      </div>
    </div>
  );
};

export default SettingsPanel;
