import React, { useState } from "react";
import { Profile, WorkExperience, Education, Project, JobPreferences } from "../types";

interface Props {
  profile: Profile;
  onSave: (profile: Profile) => void;
  onCancel: () => void;
}

const ProfileEdit: React.FC<Props> = ({ profile, onSave, onCancel }) => {
  const [edited, setEdited] = useState<Profile>(JSON.parse(JSON.stringify(profile)));

  const updatePersonal = (field: string, value: string) => {
    setEdited((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: value },
    }));
  };

  const updateJobPrefs = (field: string, value: any) => {
    setEdited((prev) => ({
      ...prev,
      job_preferences: { ...prev.job_preferences, [field]: value },
    }));
  };

  const updateWorkExp = (index: number, field: string, value: string) => {
    setEdited((prev) => {
      const exp = [...prev.work_experience];
      exp[index] = { ...exp[index], [field]: value };
      return { ...prev, work_experience: exp };
    });
  };

  const addWorkExp = () => {
    setEdited((prev) => ({
      ...prev,
      work_experience: [...prev.work_experience, { company: "", title: "", start_date: "", end_date: "", description: "", location: "" }],
    }));
  };

  const removeWorkExp = (index: number) => {
    setEdited((prev) => ({
      ...prev,
      work_experience: prev.work_experience.filter((_, i) => i !== index),
    }));
  };

  const updateEducation = (index: number, field: string, value: string) => {
    setEdited((prev) => {
      const edu = [...prev.education];
      edu[index] = { ...edu[index], [field]: value };
      return { ...prev, education: edu };
    });
  };

  const addEducation = () => {
    setEdited((prev) => ({
      ...prev,
      education: [...prev.education, { school: "", degree: "", field: "", start_date: "", end_date: "", gpa: "" }],
    }));
  };

  const removeEducation = (index: number) => {
    setEdited((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  const updateSkills = (value: string) => {
    setEdited((prev) => ({
      ...prev,
      skills: value.split(",").map((s) => s.trim()).filter(Boolean),
    }));
  };

  const updateProject = (index: number, field: string, value: string) => {
    setEdited((prev) => {
      const proj = [...prev.projects];
      proj[index] = { ...proj[index], [field]: value };
      return { ...prev, projects: proj };
    });
  };

  const addProject = () => {
    setEdited((prev) => ({
      ...prev,
      projects: [...prev.projects, { name: "", description: "", url: "", technologies: [] }],
    }));
  };

  const removeProject = (index: number) => {
    setEdited((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="profile-edit">
      <div className="section-header">
        <h2>Edit Profile</h2>
        <div>
          <button className="btn btn-primary" onClick={() => onSave(edited)}>Save</button>
          <button className="btn btn-secondary" onClick={onCancel} style={{ marginLeft: 8 }}>Cancel</button>
        </div>
      </div>

      <div className="edit-section">
        <h4>Personal Information</h4>
        <div className="edit-grid">
          <EditField label="Name" value={edited.personal.name} onChange={(v) => updatePersonal("name", v)} />
          <EditField label="Email" value={edited.personal.email} onChange={(v) => updatePersonal("email", v)} type="email" />
          <EditField label="Phone" value={edited.personal.phone} onChange={(v) => updatePersonal("phone", v)} type="tel" />
          <EditField label="Location" value={edited.personal.location} onChange={(v) => updatePersonal("location", v)} />
          <EditField label="LinkedIn" value={edited.personal.linkedin} onChange={(v) => updatePersonal("linkedin", v)} />
          <EditField label="GitHub" value={edited.personal.github} onChange={(v) => updatePersonal("github", v)} />
          <EditField label="Website" value={edited.personal.website} onChange={(v) => updatePersonal("website", v)} />
        </div>
        <label className="edit-label">Summary</label>
        <textarea
          className="edit-textarea"
          value={edited.personal.summary}
          onChange={(e) => updatePersonal("summary", e.target.value)}
          rows={3}
        />
        <div className="edit-grid" style={{ marginTop: 8 }}>
          <EditField label="Gender" value={edited.personal.gender} onChange={(v) => updatePersonal("gender", v)} />
          <EditField label="Pronouns" value={edited.personal.pronouns} onChange={(v) => updatePersonal("pronouns", v)} />
        </div>
      </div>

      <div className="edit-section">
        <h4>Job Preferences</h4>
        <div className="edit-grid">
          <EditField label="Citizenship" value={edited.job_preferences?.citizenship || ""} onChange={(v) => updateJobPrefs("citizenship", v)} />
          <EditField label="Work Authorization" value={edited.job_preferences?.work_authorization || ""} onChange={(v) => updateJobPrefs("work_authorization", v)} />
          <EditField label="Desired Role" value={edited.job_preferences?.desired_role || ""} onChange={(v) => updateJobPrefs("desired_role", v)} />
          <EditField label="Desired Salary" value={edited.job_preferences?.desired_salary || ""} onChange={(v) => updateJobPrefs("desired_salary", v)} />
          <EditField label="Available From" value={edited.job_preferences?.available_from || ""} onChange={(v) => updateJobPrefs("available_from", v)} />
          <EditField label="Race / Ethnicity" value={edited.job_preferences?.race_ethnicity || ""} onChange={(v) => updateJobPrefs("race_ethnicity", v)} />
        </div>
        <div className="edit-grid" style={{ marginTop: 8 }}>
          <div className="edit-field">
            <label className="edit-label">Remote Preference</label>
            <select
              className="edit-input"
              value={edited.job_preferences?.remote_preference || ""}
              onChange={(e) => updateJobPrefs("remote_preference", e.target.value)}
            >
              <option value="">Any</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
            </select>
          </div>
          <div className="edit-field">
            <label className="edit-label">Visa Sponsorship</label>
            <select
              className="edit-input"
              value={edited.job_preferences?.requires_sponsorship ? "yes" : "no"}
              onChange={(e) => updateJobPrefs("requires_sponsorship", e.target.value === "yes")}
            >
              <option value="no">Not Required</option>
              <option value="yes">Requires Sponsorship</option>
            </select>
          </div>
        </div>
        <div className="edit-grid" style={{ marginTop: 8 }}>
          <ToggleField
            label="Willing to Relocate"
            value={edited.job_preferences?.willing_to_relocate || false}
            onChange={(v) => updateJobPrefs("willing_to_relocate", v)}
          />
          <EditField label="Veteran Status" value={edited.job_preferences?.veteran_status || ""} onChange={(v) => updateJobPrefs("veteran_status", v)} />
        </div>
        <div className="edit-grid" style={{ marginTop: 8 }}>
          <EditField label="Disability Status" value={edited.job_preferences?.disability_status || ""} onChange={(v) => updateJobPrefs("disability_status", v)} />
        </div>
      </div>

      <div className="edit-section">
        <div className="section-header">
          <h4>Work Experience</h4>
          <button className="btn btn-small" onClick={addWorkExp}>+ Add</button>
        </div>
        {edited.work_experience.map((w, i) => (
          <div key={i} className="edit-card">
            <div className="edit-grid">
              <EditField label="Company" value={w.company} onChange={(v) => updateWorkExp(i, "company", v)} />
              <EditField label="Title" value={w.title} onChange={(v) => updateWorkExp(i, "title", v)} />
              <EditField label="Start Date" value={w.start_date} onChange={(v) => updateWorkExp(i, "start_date", v)} />
              <EditField label="End Date" value={w.end_date} onChange={(v) => updateWorkExp(i, "end_date", v)} />
              <EditField label="Location" value={w.location} onChange={(v) => updateWorkExp(i, "location", v)} />
            </div>
            <label className="edit-label">Description</label>
            <textarea
              className="edit-textarea"
              value={w.description}
              onChange={(e) => updateWorkExp(i, "description", e.target.value)}
              rows={2}
            />
            <button className="btn btn-danger btn-small" onClick={() => removeWorkExp(i)}>Remove</button>
          </div>
        ))}
      </div>

      <div className="edit-section">
        <div className="section-header">
          <h4>Education</h4>
          <button className="btn btn-small" onClick={addEducation}>+ Add</button>
        </div>
        {edited.education.map((e, i) => (
          <div key={i} className="edit-card">
            <div className="edit-grid">
              <EditField label="School" value={e.school} onChange={(v) => updateEducation(i, "school", v)} />
              <EditField label="Degree" value={e.degree} onChange={(v) => updateEducation(i, "degree", v)} />
              <EditField label="Field" value={e.field} onChange={(v) => updateEducation(i, "field", v)} />
              <EditField label="Start Date" value={e.start_date} onChange={(v) => updateEducation(i, "start_date", v)} />
              <EditField label="End Date" value={e.end_date} onChange={(v) => updateEducation(i, "end_date", v)} />
              <EditField label="GPA" value={e.gpa} onChange={(v) => updateEducation(i, "gpa", v)} />
            </div>
            <button className="btn btn-danger btn-small" onClick={() => removeEducation(i)}>Remove</button>
          </div>
        ))}
      </div>

      <div className="edit-section">
        <h4>Skills</h4>
        <label className="edit-label">Comma separated list</label>
        <input
          type="text"
          className="edit-input"
          value={edited.skills.join(", ")}
          onChange={(e) => updateSkills(e.target.value)}
          placeholder="Python, React, TypeScript, ..."
        />
      </div>

      <div className="edit-section">
        <div className="section-header">
          <h4>Projects</h4>
          <button className="btn btn-small" onClick={addProject}>+ Add</button>
        </div>
        {edited.projects.map((proj, i) => (
          <div key={i} className="edit-card">
            <div className="edit-grid">
              <EditField label="Name" value={proj.name} onChange={(v) => updateProject(i, "name", v)} />
              <EditField label="URL" value={proj.url} onChange={(v) => updateProject(i, "url", v)} />
            </div>
            <label className="edit-label">Description</label>
            <textarea
              className="edit-textarea"
              value={proj.description}
              onChange={(e) => updateProject(i, "description", e.target.value)}
              rows={2}
            />
            <button className="btn btn-danger btn-small" onClick={() => removeProject(i)}>Remove</button>
          </div>
        ))}
      </div>
    </div>
  );
};

const EditField: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}> = ({ label, value, onChange, type = "text" }) => (
  <div className="edit-field">
    <label className="edit-label">{label}</label>
    <input
      type={type}
      className="edit-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

const ToggleField: React.FC<{
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}> = ({ label, value, onChange }) => (
  <div className="edit-field">
    <label className="edit-label">{label}</label>
    <div className="toggle-wrapper">
      <button
        type="button"
        className={`toggle-btn ${value ? "active" : ""}`}
        onClick={() => onChange(!value)}
      >
        {value ? "Yes" : "No"}
      </button>
    </div>
  </div>
);

export default ProfileEdit;
