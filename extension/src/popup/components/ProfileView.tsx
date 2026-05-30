import React from "react";
import { Profile } from "../types";

interface Props {
  profile: Profile;
  onEdit: () => void;
}

const ProfileView: React.FC<Props> = ({ profile, onEdit }) => {
  const p = profile.personal;
  const jp = profile.job_preferences || {} as any;

  return (
    <div className="profile-view">
      <div className="section-header">
        <h2>Your Profile</h2>
        <button className="btn btn-secondary" onClick={onEdit}>Edit</button>
      </div>

      <div className="profile-card">
        <h3>{p.name || "No name set"}</h3>
        {p.summary && <p className="summary">{p.summary}</p>}
      </div>

      <div className="info-section">
        <h4>Contact</h4>
        <div className="info-grid">
          {p.email && <InfoItem label="Email" value={p.email} />}
          {p.phone && <InfoItem label="Phone" value={p.phone} />}
          {p.location && <InfoItem label="Location" value={p.location} />}
          {p.linkedin && <InfoItem label="LinkedIn" value={p.linkedin} isLink />}
          {p.github && <InfoItem label="GitHub" value={p.github} isLink />}
          {p.website && <InfoItem label="Website" value={p.website} isLink />}
          {p.gender && <InfoItem label="Gender" value={p.gender} />}
          {p.pronouns && <InfoItem label="Pronouns" value={p.pronouns} />}
        </div>
      </div>

      {(jp.citizenship || jp.work_authorization || jp.willing_to_relocate || jp.remote_preference || jp.desired_role || jp.desired_salary) && (
        <div className="info-section">
          <h4>Job Preferences</h4>
          <div className="info-grid">
            {jp.citizenship && <InfoItem label="Citizenship" value={jp.citizenship} />}
            {jp.work_authorization && <InfoItem label="Work Authorization" value={jp.work_authorization} />}
            {jp.requires_sponsorship !== undefined && (
              <InfoItem label="Requires Sponsorship" value={jp.requires_sponsorship ? "Yes" : "No"} />
            )}
            {jp.willing_to_relocate !== undefined && (
              <InfoItem label="Willing to Relocate" value={jp.willing_to_relocate ? "Yes" : "No"} />
            )}
            {jp.remote_preference && <InfoItem label="Remote Preference" value={jp.remote_preference} />}
            {jp.desired_role && <InfoItem label="Desired Role" value={jp.desired_role} />}
            {jp.desired_salary && <InfoItem label="Desired Salary" value={jp.desired_salary} />}
            {jp.available_from && <InfoItem label="Available From" value={jp.available_from} />}
            {jp.race_ethnicity && <InfoItem label="Race/Ethnicity" value={jp.race_ethnicity} />}
            {jp.veteran_status && <InfoItem label="Veteran Status" value={jp.veteran_status} />}
            {jp.disability_status && <InfoItem label="Disability" value={jp.disability_status} />}
          </div>
        </div>
      )}

      {profile.skills.length > 0 && (
        <div className="info-section">
          <h4>Skills</h4>
          <div className="skill-tags">
            {profile.skills.map((s, i) => (
              <span key={i} className="skill-tag">{s}</span>
            ))}
          </div>
        </div>
      )}

      {profile.work_experience.length > 0 && (
        <div className="info-section">
          <h4>Work Experience ({profile.work_experience.length})</h4>
          {profile.work_experience.map((w, i) => (
            <div key={i} className="exp-item">
              <strong>{w.title}</strong> at {w.company}
              <br />
              <span className="date-range">{w.start_date} - {w.end_date || "Present"}</span>
            </div>
          ))}
        </div>
      )}

      {profile.education.length > 0 && (
        <div className="info-section">
          <h4>Education ({profile.education.length})</h4>
          {profile.education.map((e, i) => (
            <div key={i} className="exp-item">
              <strong>{e.degree} in {e.field}</strong>
              <br />
              {e.school} ({e.start_date} - {e.end_date})
            </div>
          ))}
        </div>
      )}

      {profile.projects.length > 0 && (
        <div className="info-section">
          <h4>Projects ({profile.projects.length})</h4>
          {profile.projects.map((proj, i) => (
            <div key={i} className="exp-item">
              <strong>{proj.name}</strong>
              <br />
              <span>{proj.description}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const InfoItem: React.FC<{ label: string; value: string; isLink?: boolean }> = ({
  label, value, isLink,
}) => (
  <div className="info-item">
    <span className="info-label">{label}</span>
    {isLink ? (
      <a href={value.startsWith("http") ? value : `https://${value}`} target="_blank" rel="noreferrer" className="info-link">
        {value}
      </a>
    ) : (
      <span className="info-value">{value}</span>
    )}
  </div>
);

export default ProfileView;
