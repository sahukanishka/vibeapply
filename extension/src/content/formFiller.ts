import { FieldMapping, GeneratedResponse } from "../popup/types";

interface ResumeFileData {
  name: string;
  type: string;
  base64: string;
}

export function fillFormFields(
  mappings: FieldMapping[],
  generatedResponses: GeneratedResponse[],
  resumeFile?: ResumeFileData | null,
): number {
  let filledCount = 0;

  for (const mapping of mappings) {
    const el = findElement(mapping.id);
    if (!el || !mapping.value) continue;

    try {
      fillElement(el, mapping.value);
      dispatchEvents(el);
      filledCount++;
    } catch {
      // skip fields that can't be filled
    }
  }

  for (const resp of generatedResponses) {
    const el = findElement(resp.id);
    if (!el || !resp.response) continue;

    try {
      fillElement(el, resp.response);
      dispatchEvents(el);
      filledCount++;
    } catch {
      // skip
    }
  }

  if (resumeFile) {
    filledCount += attachResumeToFileInputs(resumeFile);
  }

  return filledCount;
}

function findElement(id: string): HTMLElement | null {
  let el = document.getElementById(id);
  if (el) return el;

  el = document.querySelector(`[name="${CSS.escape(id)}"]`) as HTMLElement;
  if (el) return el;

  const allInputs = document.querySelectorAll("input, textarea, select");
  for (const input of allInputs) {
    const inp = input as HTMLInputElement;
    const label = getFieldLabel(inp);
    if (label.toLowerCase().includes(id.toLowerCase())) {
      return inp;
    }
  }

  return null;
}

function getFieldLabel(el: HTMLElement): string {
  const input = el as HTMLInputElement;
  if (input.labels && input.labels.length > 0) {
    return input.labels[0].textContent || "";
  }
  const wrapper = el.closest("div, fieldset, li, td");
  if (wrapper) {
    const labelEl = wrapper.querySelector("label, legend");
    if (labelEl) return labelEl.textContent || "";
  }
  return input.placeholder || input.name || "";
}

function fillElement(el: HTMLElement, value: string): void {
  const tag = el.tagName.toLowerCase();

  if (tag === "select") {
    const select = el as HTMLSelectElement;
    const options = Array.from(select.options);
    const match = options.find(
      (o) =>
        o.textContent?.trim().toLowerCase() === value.toLowerCase() ||
        o.value.toLowerCase() === value.toLowerCase()
    );
    if (match) {
      select.value = match.value;
    } else {
      const partial = options.find((o) =>
        o.textContent?.trim().toLowerCase().includes(value.toLowerCase())
      );
      if (partial) select.value = partial.value;
    }
    return;
  }

  if (tag === "input") {
    const input = el as HTMLInputElement;
    if (input.type === "checkbox" || input.type === "radio") {
      const shouldCheck = ["true", "yes", "1", "checked", "on"].includes(value.toLowerCase());
      if (input.type === "radio") {
        const radioGroup = document.querySelectorAll(`input[name="${CSS.escape(input.name)}"]`);
        radioGroup.forEach((r) => {
          const radio = r as HTMLInputElement;
          radio.checked = radio.value.toLowerCase() === value.toLowerCase();
        });
      } else {
        input.checked = shouldCheck;
      }
      return;
    }
    input.value = value;
    return;
  }

  if (tag === "textarea") {
    (el as HTMLTextAreaElement).value = value;
    return;
  }

  if (el.isContentEditable) {
    el.textContent = value;
    return;
  }

  (el as HTMLInputElement).value = value;
}

function dispatchEvents(el: HTMLElement): void {
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.dispatchEvent(new Event("blur", { bubbles: true }));

  const tag = el.tagName.toLowerCase();
  if (tag === "select") {
    el.dispatchEvent(new Event("selectionchange", { bubbles: true }));
  }
}

export function highlightFilledFields(): void {
  const style = document.createElement("style");
  style.id = "vibeapply-highlights";
  style.textContent = `
    .vibeapply-filled {
      outline: 2px solid #4CAF50 !important;
      outline-offset: 2px !important;
      background-color: #f0fdf4 !important;
      transition: outline 0.3s ease !important;
    }
  `;
  document.head.appendChild(style);
}

export function removeHighlights(): void {
  const style = document.getElementById("vibeapply-highlights");
  if (style) style.remove();
  document.querySelectorAll(".vibeapply-filled").forEach((el) => {
    el.classList.remove("vibeapply-filled");
  });
}

function attachResumeToFileInputs(resumeFile: ResumeFileData): number {
  let attached = 0;
  const fileInputs = document.querySelectorAll<HTMLInputElement>(
    'input[type="file"]'
  );

  for (const input of fileInputs) {
    const label = getFieldLabel(input).toLowerCase();
    const name = (input.name || input.id || "").toLowerCase();
    const combined = `${label} ${name}`;

    const isResumeField =
      combined.includes("resume") ||
      combined.includes("cv") ||
      combined.includes("résumé") ||
      combined.includes("upload") ||
      combined.includes("attach") ||
      combined.includes("file");

    if (!isResumeField) continue;

    try {
      const binaryStr = atob(resumeFile.base64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: resumeFile.type });
      const file = new File([blob], resumeFile.name, { type: resumeFile.type });

      const dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;

      input.dispatchEvent(new Event("change", { bubbles: true }));
      input.classList.add("vibeapply-filled");
      attached++;
    } catch {
      // skip problematic file inputs
    }
  }

  return attached;
}
