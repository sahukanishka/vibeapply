import { Profile } from "../popup/types";

const PROFILE_KEY = "vibeapply_profile";
const API_URL_KEY = "vibeapply_api_url";
const AI_PROVIDER_KEY = "vibeapply_ai_provider";
const RESUME_FILE_KEY = "vibeapply_resume_file";

export interface ResumeFile {
  name: string;
  type: string;
  base64: string;
}

export async function getProfile(): Promise<Profile | null> {
  const result = await chrome.storage.local.get(PROFILE_KEY);
  return result[PROFILE_KEY] || null;
}

export async function saveProfile(profile: Profile): Promise<void> {
  await chrome.storage.local.set({ [PROFILE_KEY]: profile });
}

export async function clearProfile(): Promise<void> {
  await chrome.storage.local.remove(PROFILE_KEY);
}

export async function getApiBaseUrl(): Promise<string> {
  const result = await chrome.storage.local.get(API_URL_KEY);
  return result[API_URL_KEY] || "http://localhost:8000";
}

export async function setApiBaseUrl(url: string): Promise<void> {
  await chrome.storage.local.set({ [API_URL_KEY]: url });
}

export async function getAiProvider(): Promise<string> {
  const result = await chrome.storage.local.get(AI_PROVIDER_KEY);
  return result[AI_PROVIDER_KEY] || "openai";
}

export async function setAiProvider(provider: string): Promise<void> {
  await chrome.storage.local.set({ [AI_PROVIDER_KEY]: provider });
}

export async function getResumeFile(): Promise<ResumeFile | null> {
  const result = await chrome.storage.local.get(RESUME_FILE_KEY);
  return result[RESUME_FILE_KEY] || null;
}

export async function saveResumeFile(file: ResumeFile): Promise<void> {
  await chrome.storage.local.set({ [RESUME_FILE_KEY]: file });
}

export async function clearResumeFile(): Promise<void> {
  await chrome.storage.local.remove(RESUME_FILE_KEY);
}

export async function callApi(
  endpoint: string,
  options: RequestInit = {}
): Promise<any> {
  const baseUrl = await getApiBaseUrl();
  const url = `${baseUrl}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(err.detail || `API error: ${response.status}`);
  }
  return response.json();
}
