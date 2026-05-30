import { FormField, JobContext } from "../popup/types";

export function detectFormFields(): FormField[] {
  const fields: FormField[] = [];
  const inputs = document.querySelectorAll(
    "input:not([type='hidden']):not([type='submit']):not([type='button']):not([type='image']):not([type='reset']), textarea, select"
  );

  inputs.forEach((el, index) => {
    const input = el as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    const field: FormField = {
      id: input.id || input.name || `field_${index}`,
      tag: input.tagName.toLowerCase(),
      type: getInputType(input),
      label: getLabel(input),
      placeholder: (input as HTMLInputElement).placeholder || "",
      name: input.name || input.id || "",
      options: [],
      isRequired: input.required || input.getAttribute("aria-required") === "true",
      surroundingText: getSurroundingText(input),
    };

    if (input.tagName === "SELECT") {
      const select = input as HTMLSelectElement;
      field.options = Array.from(select.options).map((o) => o.textContent?.trim() || o.value);
    }

    fields.push(field);
  });

  return fields;
}

function getInputType(el: Element): string {
  const tag = el.tagName.toLowerCase();
  if (tag === "textarea") return "textarea";
  if (tag === "select") return "select";
  const input = el as HTMLInputElement;
  return input.type || "text";
}

function getLabel(input: Element): string {
  const id = input.id;
  if (id) {
    const label = document.querySelector(`label[for="${CSS.escape(id)}"]`);
    if (label) return label.textContent?.trim() || "";
  }

  const parent = input.closest("label");
  if (parent) return parent.textContent?.replace(input instanceof HTMLInputElement ? input.value : "", "").trim() || "";

  const wrapper = input.closest("div, fieldset, li, td, .form-group, .field");
  if (wrapper) {
    const labelEl = wrapper.querySelector("label, legend, .label, .field-label");
    if (labelEl) return labelEl.textContent?.trim() || "";
  }

  const prev = input.previousElementSibling;
  if (prev && ["LABEL", "SPAN", "DIV", "H4", "H5", "STRONG"].includes(prev.tagName)) {
    return prev.textContent?.trim() || "";
  }

  return (input as HTMLInputElement).placeholder || (input as HTMLInputElement).name || "";
}

function getSurroundingText(input: Element): string {
  const wrapper = input.closest("div, fieldset, li, td, section, .form-group, .field");
  if (wrapper) {
    return wrapper.textContent?.trim().slice(0, 500) || "";
  }
  return "";
}

export function extractJobContext(): JobContext {
  let description = "";

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) description = metaDesc.getAttribute("content") || "";

  const bodyText = document.body.innerText.slice(0, 10000);
  description = bodyText;

  const companySelectors = [
    '[data-company]', '.company-name', '.employer-name', '.organization',
    '[itemprop="hiringOrganization"]', '[itemprop="name"]',
  ];
  let company = "";
  for (const sel of companySelectors) {
    const el = document.querySelector(sel);
    if (el) {
      company = el.textContent?.trim() || "";
      break;
    }
  }

  const titleSelectors = [
    'h1', '[data-job-title]', '.job-title', '.position-title',
    '[itemprop="title"]', '.posting-title',
  ];
  let title = "";
  for (const sel of titleSelectors) {
    const el = document.querySelector(sel);
    if (el) {
      const text = el.textContent?.trim() || "";
      if (text.length < 150) {
        title = text;
        break;
      }
    }
  }

  return {
    company,
    title,
    description,
    url: window.location.href,
  };
}
