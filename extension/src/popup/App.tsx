import React, { useState, useEffect, useCallback } from "react";
import ResumeUpload from "./components/ResumeUpload";
import ProfileView from "./components/ProfileView";
import ProfileEdit from "./components/ProfileEdit";
import SettingsPanel from "./components/SettingsPanel";
import FillButton from "./components/FillButton";
import { Profile, PersonalInfo, WorkExperience, Education, Project, JobPreferences } from "./types";
import { getProfile, saveProfile, getApiBaseUrl, getResumeFile } from "../utils/storage";

type View = "upload" | "profile" | "edit" | "settings";

const emptyProfile: Profile = {
  id: "default",
  personal: {
    name: "", email: "", phone: "", location: "",
    linkedin: "", github: "", website: "", summary: "",
    gender: "", pronouns: "",
  },
  job_preferences: {
    citizenship: "", work_authorization: "", requires_sponsorship: false,
    willing_to_relocate: false, remote_preference: "",
    desired_salary: "", desired_role: "", available_from: "",
    race_ethnicity: "", veteran_status: "", disability_status: "",
  },
  work_experience: [],
  education: [],
  skills: [],
  projects: [],
};

const App: React.FC = () => {
  const [view, setView] = useState<View>("upload");
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [fillStatus, setFillStatus] = useState<string>("");

  useEffect(() => {
    getProfile().then((p) => {
      if (p) {
        setProfile(p);
        setView("profile");
      }
      setLoading(false);
    });
  }, []);

  const handleProfileUpdate = useCallback(async (updated: Profile) => {
    setProfile(updated);
    await saveProfile(updated);
  }, []);

  const fillCurrentTab = useCallback(async () => {
    setFillStatus("Analyzing form...");
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) {
        setFillStatus("Could not access current tab");
        return;
      }

      const apiUrl = await getApiBaseUrl();
      const resumeFile = await getResumeFile();

      const response = await chrome.tabs.sendMessage(tab.id, {
        type: "FILL_FORM",
        profile,
        apiUrl,
        resumeFile,
      });

      if (response?.success) {
        setFillStatus(`Filled ${response.filledCount || 0} fields successfully!`);
      } else {
        setFillStatus(response?.error || "Failed to fill form");
      }
    } catch (err: any) {
      setFillStatus(`Error: ${err.message}`);
    }
    setTimeout(() => setFillStatus(""), 5000);
  }, [profile]);

  if (loading) {
    return <div className="popup-loading">Loading...</div>;
  }

  return (
    <div className="popup-container">
      <div className="popup-header">
        <div className="popup-title-row">
          <img src="/logo48.png" alt="VibeApply" className="popup-logo" />
          <h1 className="popup-title">VibeApply</h1>
        </div>
        <nav className="popup-nav">
          <button
            className={`nav-btn ${view === "upload" ? "active" : ""}`}
            onClick={() => setView("upload")}
          >
            Upload
          </button>
          <button
            className={`nav-btn ${view === "profile" ? "active" : ""}`}
            onClick={() => setView("profile")}
            disabled={!profile.id}
          >
            Profile
          </button>
          <button
            className={`nav-btn ${view === "settings" ? "active" : ""}`}
            onClick={() => setView("settings")}
          >
            Settings
          </button>
        </nav>
      </div>

      <div className="popup-content">
        {view === "upload" && (
          <ResumeUpload
            onProfileParsed={(p) => {
              handleProfileUpdate(p);
              setView("profile");
            }}
          />
        )}
        {view === "profile" && (
          <ProfileView
            profile={profile}
            onEdit={() => setView("edit")}
          />
        )}
        {view === "edit" && (
          <ProfileEdit
            profile={profile}
            onSave={(p) => {
              handleProfileUpdate(p);
              setView("profile");
            }}
            onCancel={() => setView("profile")}
          />
        )}
        {view === "settings" && <SettingsPanel />}
      </div>

      {profile.id && view !== "upload" && (
        <div className="popup-footer">
          <FillButton onClick={fillCurrentTab} />
          {fillStatus && <div className="fill-status">{fillStatus}</div>}
        </div>
      )}
    </div>
  );
};

export default App;
