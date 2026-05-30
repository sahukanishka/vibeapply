import { detectFormFields, extractJobContext } from "./formDetector";
import { fillFormFields, highlightFilledFields, removeHighlights } from "./formFiller";
import { Profile, FormField, JobContext } from "../popup/types";

interface FillMessage {
  type: "FILL_FORM";
  profile: Profile;
  apiUrl: string;
  resumeFile?: { name: string; type: string; base64: string } | null;
}

interface PingMessage {
  type: "PING";
}

chrome.runtime.onMessage.addListener((message: FillMessage | PingMessage, _sender, sendResponse) => {
  if (message.type === "PING") {
    sendResponse({ ready: true });
    return true;
  }

  if (message.type === "FILL_FORM") {
    handleFillForm(message).then(sendResponse).catch((err) => {
      sendResponse({ success: false, error: err.message });
    });
    return true;
  }

  return false;
});

async function handleFillForm(msg: FillMessage) {
  const { profile, apiUrl, resumeFile } = msg;

  const formFields = detectFormFields();
  if (formFields.length === 0) {
    return { success: false, error: "No form fields detected on this page" };
  }

  const jobContext = extractJobContext();

  const analyzeResponse = await fetch(`${apiUrl}/api/analyze-form`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      profile_id: profile.id || "default",
      form_fields: formFields,
      job_context: jobContext,
    }),
  });

  if (!analyzeResponse.ok) {
    const err = await analyzeResponse.json().catch(() => ({}));
    return { success: false, error: err.detail || "Form analysis failed" };
  }

  const analysis = await analyzeResponse.json();

  const fieldMappings = analysis.field_mappings || [];
  const generatedResponses = analysis.generated_responses || [];

  highlightFilledFields();
  const filledCount = fillFormFields(fieldMappings, generatedResponses, resumeFile);

  return {
    success: true,
    filledCount,
    totalFields: formFields.length,
    generatedResponses: generatedResponses.length,
    unmappedFields: analysis.unmapped_fields || [],
  };
}

console.log("[VibeApply] Content script loaded");
