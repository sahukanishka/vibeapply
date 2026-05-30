export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  summary: string;
  gender: string;
  pronouns: string;
}

export interface JobPreferences {
  citizenship: string;
  work_authorization: string;
  requires_sponsorship: boolean;
  willing_to_relocate: boolean;
  remote_preference: string;
  desired_salary: string;
  desired_role: string;
  available_from: string;
  race_ethnicity: string;
  veteran_status: string;
  disability_status: string;
}

export interface WorkExperience {
  company: string;
  title: string;
  start_date: string;
  end_date: string;
  description: string;
  location: string;
}

export interface Education {
  school: string;
  degree: string;
  field: string;
  start_date: string;
  end_date: string;
  gpa: string;
}

export interface Project {
  name: string;
  description: string;
  url: string;
  technologies: string[];
}

export interface Profile {
  id: string;
  personal: PersonalInfo;
  job_preferences: JobPreferences;
  work_experience: WorkExperience[];
  education: Education[];
  skills: string[];
  projects: Project[];
}

export interface FormField {
  id: string;
  tag: string;
  type: string;
  label: string;
  placeholder: string;
  name: string;
  options: string[];
  isRequired: boolean;
  surroundingText: string;
}

export interface JobContext {
  company: string;
  title: string;
  description: string;
  url: string;
}

export interface FieldMapping {
  id: string;
  value: string;
  confidence: number;
  fieldType: string;
}

export interface GeneratedResponse {
  id: string;
  question: string;
  response: string;
  confidence: number;
}
