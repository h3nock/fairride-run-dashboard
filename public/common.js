export async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

const MODEL_ORDER = [
  "gpt-4o-mini",
  "gpt-5-mini",
  "openai/gpt-oss-20b",
  "openai/gpt-oss-120b",
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
];

export function formatTimestampLocal(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatNumber(value, digits) {
  const number = Number(value);
  if (Number.isNaN(number)) {
    return "—";
  }
  return number.toFixed(digits);
}

export function formatSigned(value) {
  const number = Number(value);
  if (Number.isNaN(number)) {
    return "—";
  }
  if (number > 0) {
    return `+${number}`;
  }
  return `${number}`;
}

export function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderPromptSections(container, sections, rawMarkdown) {
  container.innerHTML = "";

  if (!sections.length) {
    const fallback = document.createElement("article");
    fallback.className = "prompt-section";
    fallback.innerHTML = `
      <div class="prompt-section-head">
        <h3>Prompt Snapshot</h3>
      </div>
      <pre class="prompt-section-body">${escapeHtml(rawMarkdown || "No prompt snapshot available.")}</pre>
    `;
    container.appendChild(fallback);
    return;
  }

  for (const section of sections) {
    const article = document.createElement("article");
    article.className = "prompt-section";
    article.innerHTML = `
      <div class="prompt-section-head">
        <h3>${escapeHtml(section.title)}</h3>
      </div>
      <pre class="prompt-section-body">${escapeHtml(section.body)}</pre>
    `;
    container.appendChild(article);
  }
}

export function wirePromptModal({ modal, openButton, closeButton, backdrop }) {
  function openModal() {
    modal.hidden = false;
  }

  function closeModal() {
    modal.hidden = true;
  }

  openButton.addEventListener("click", openModal);
  closeButton.addEventListener("click", closeModal);
  backdrop.addEventListener("click", closeModal);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });

  return { openModal, closeModal };
}

export function runGroupKey(run) {
  return [
    run.input_file || "",
    run.prompt_version || "",
    run.sample_spec || "",
    run.selection_mode || "",
    run.rows_written || "",
  ].join("|");
}

export function basename(path) {
  if (!path) return "unknown input";
  return String(path).split("/").pop();
}

export function buildRunGroups(runs) {
  const groups = new Map();
  for (const run of runs) {
    const key = runGroupKey(run);
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        anchorRunId: run.run_id,
        promptVersion: run.prompt_version || "unknown prompt",
        inputFile: run.input_file || "",
        rowsWritten: run.rows_written || "",
        sampleSpec: run.sample_spec || "",
        selectionMode: run.selection_mode || "",
      });
    }
  }
  return Array.from(groups.values());
}

export function sortedRunsByPreference(runs, anchorRunId) {
  const rank = new Map(MODEL_ORDER.map((name, index) => [name, index]));
  return [...runs].sort((a, b) => {
    if (a.run_id === anchorRunId) return -1;
    if (b.run_id === anchorRunId) return 1;
    const rankA = rank.has(a.model_name) ? rank.get(a.model_name) : Number.POSITIVE_INFINITY;
    const rankB = rank.has(b.model_name) ? rank.get(b.model_name) : Number.POSITIVE_INFINITY;
    if (rankA !== rankB) return rankA - rankB;
    return String(a.model_name).localeCompare(String(b.model_name));
  });
}

export function uniqueRunsByModel(runs) {
  const seen = new Set();
  const unique = [];
  for (const run of runs) {
    const key = run.model_name || run.run_id;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    unique.push(run);
  }
  return unique;
}
