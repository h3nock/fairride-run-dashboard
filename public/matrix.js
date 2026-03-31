import {
  basename,
  buildRunGroups,
  escapeHtml,
  fetchJson,
  formatNumber,
  renderPromptSections,
  runGroupKey,
  sortedRunsByPreference,
  uniqueRunsByModel,
  wirePromptModal,
} from "./common.js";

const state = {
  runs: [],
  runGroups: [],
  currentGroup: null,
  currentRun: null,
  currentComparison: null,
  filteredRows: [],
};

const elements = {
  runGroupSelect: document.querySelector("#run-group-select"),
  reviewLink: document.querySelector("#review-link"),
  compareLink: document.querySelector("#compare-link"),
  searchBox: document.querySelector("#search-box"),
  sortSelect: document.querySelector("#sort-select"),
  tableCount: document.querySelector("#table-count"),
  matrixWrap: document.querySelector("#matrix-wrap"),
  matrixEmpty: document.querySelector("#matrix-empty"),
  matrixHead: document.querySelector("#matrix-head"),
  matrixBody: document.querySelector("#matrix-body"),
  promptModal: document.querySelector("#prompt-modal"),
  openPrompts: document.querySelector("#open-prompts"),
  closePrompts: document.querySelector("#close-prompts"),
  closePromptsBackdrop: document.querySelector("#close-prompts-backdrop"),
  promptSections: document.querySelector("#prompt-sections"),
};

wirePromptModal({
  modal: elements.promptModal,
  openButton: elements.openPrompts,
  closeButton: elements.closePrompts,
  backdrop: elements.closePromptsBackdrop,
});

function queryAnchorRunId() {
  return new URLSearchParams(window.location.search).get("anchor");
}

function updateAnchorUrl(runId) {
  const url = new URL(window.location.href);
  url.searchParams.set("anchor", runId);
  window.history.replaceState({}, "", url);
}

function renderRunGroups(groups) {
  elements.runGroupSelect.innerHTML = "";
  for (const group of groups) {
    const option = document.createElement("option");
    option.value = group.key;
    option.textContent = `${group.promptVersion} · ${group.rowsWritten || group.sampleSpec} rides · ${basename(group.inputFile)}`;
    elements.runGroupSelect.appendChild(option);
  }
}

function buildRows() {
  const models = uniqueRunsByModel(sortedRunsByPreference(state.currentComparison?.cohort_runs || [], state.currentComparison?.anchor_run_id));
  return (state.currentComparison?.comparison_rows || []).map((row, index) => ({
    index,
    trip: row.trip,
    models: models.map((model) => {
      const match = row.models.find((item) => item.run_id === model.run_id);
      return {
        ...model,
        agent1_rating: match?.agent1_rating ?? null,
        agent1_comment: match?.agent1_comment ?? "",
        agent2_rating: match?.agent2_rating ?? null,
        agent2_comment: match?.agent2_comment ?? "",
      };
    }),
    agent1Spread: Number(row.agent1_spread || 0),
    agent2Spread: Number(row.agent2_spread || 0),
    combinedSpread: Number(row.agent1_spread || 0) + Number(row.agent2_spread || 0),
  }));
}

function sortComparator(mode) {
  switch (mode) {
    case "largest-agent1-spread":
      return (a, b) => b.agent1Spread - a.agent1Spread || a.index - b.index;
    case "largest-combined-spread":
      return (a, b) => b.combinedSpread - a.combinedSpread || a.index - b.index;
    case "highest-charge":
      return (a, b) => Number(b.trip.rider_total_charge) - Number(a.trip.rider_total_charge);
    case "input-order":
      return (a, b) => a.index - b.index;
    case "largest-agent2-spread":
    default:
      return (a, b) => b.agent2Spread - a.agent2Spread || a.index - b.index;
  }
}

function applyFilters() {
  const query = elements.searchBox.value.trim().toLowerCase();
  let rows = buildRows();

  if (query) {
    rows = rows.filter((row) => {
      const haystack = [
        row.trip.service_label,
        row.trip.pickup_zone,
        row.trip.dropoff_zone,
        row.trip.pickup_borough,
        row.trip.dropoff_borough,
        ...row.models.flatMap((model) => [
          model.model_name,
          model.provider_name,
          model.agent1_comment,
          model.agent2_comment,
        ]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }

  rows.sort(sortComparator(elements.sortSelect.value));
  state.filteredRows = rows;
  renderMatrix(rows);
}

function renderMatrix(rows) {
  const models = uniqueRunsByModel(sortedRunsByPreference(state.currentComparison?.cohort_runs || [], state.currentComparison?.anchor_run_id));
  elements.tableCount.textContent = `${rows.length} ride(s) shown`;
  elements.matrixHead.innerHTML = "";
  elements.matrixBody.innerHTML = "";

  if (!rows.length || !models.length) {
    elements.matrixEmpty.hidden = false;
    elements.matrixWrap.hidden = true;
    return;
  }

  elements.matrixEmpty.hidden = true;
  elements.matrixWrap.hidden = false;

  const headerTop = document.createElement("tr");
  const rideHeader = document.createElement("th");
  rideHeader.className = "matrix-sticky-col";
  rideHeader.rowSpan = 2;
  rideHeader.textContent = "Ride";
  headerTop.appendChild(rideHeader);

  for (const model of models) {
    const summary = summarizeModel(rows, model.run_id);
    const th = document.createElement("th");
    th.colSpan = 2;
    th.className = "matrix-model-group";
    th.innerHTML = `
      <div class="matrix-model-title">${escapeHtml(model.model_name || "unknown model")}</div>
      <div class="matrix-model-summary">
        <span>A1 ${escapeHtml(formatSpread(summary.agent1Mean))}</span>
        <span>A2 ${escapeHtml(formatSpread(summary.agent2Mean))}</span>
        <span>Δ ${escapeHtml(formatSignedDelta(summary.deltaMean))}</span>
      </div>
    `;
    headerTop.appendChild(th);
  }

  const headerBottom = document.createElement("tr");
  for (const _model of models) {
    const a1 = document.createElement("th");
    a1.className = "matrix-agent-header";
    a1.textContent = "Agent 1";
    headerBottom.appendChild(a1);

    const a2 = document.createElement("th");
    a2.className = "matrix-agent-header";
    a2.textContent = "Agent 2";
    headerBottom.appendChild(a2);
  }

  elements.matrixHead.appendChild(headerTop);
  elements.matrixHead.appendChild(headerBottom);

  for (const row of rows) {
    const tr = document.createElement("tr");

    const tripTd = document.createElement("td");
    tripTd.className = "matrix-sticky-col matrix-trip-cell";
    tripTd.innerHTML = `
      <div class="matrix-trip-title">${escapeHtml(row.trip.pickup_zone)} → ${escapeHtml(row.trip.dropoff_zone)}</div>
      <div class="matrix-trip-meta">${escapeHtml(row.trip.service_label)} · ${escapeHtml(formatNumber(row.trip.wait_time_mins, 1))} min wait · $${escapeHtml(formatNumber(row.trip.rider_total_charge, 2))}</div>
      <div class="matrix-trip-facts">${escapeHtml(row.trip.day_context_label)} · ${escapeHtml(row.trip.time_context_label)} · ${escapeHtml(row.trip.pickup_borough)} → ${escapeHtml(row.trip.dropoff_borough)}</div>
    `;
    tr.appendChild(tripTd);

    for (const model of row.models) {
      tr.appendChild(buildAgentCell(model.agent1_rating, model.agent1_comment));
      tr.appendChild(buildAgentCell(model.agent2_rating, model.agent2_comment));
    }

    elements.matrixBody.appendChild(tr);
  }
}

function buildAgentCell(rating, comment) {
  const td = document.createElement("td");
  td.className = "matrix-agent-cell";
  td.innerHTML = `
    <div class="matrix-cell-rating">Rating ${escapeHtml(rating ?? "—")}</div>
    <div class="matrix-cell-comment">${escapeHtml(comment || "")}</div>
  `;
  return td;
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + Number(value), 0) / values.length;
}

function summarizeModel(rows, runId) {
  const agent1Values = [];
  const agent2Values = [];

  for (const row of rows) {
    const match = row.models.find((item) => item.run_id === runId);
    if (!match) {
      continue;
    }
    if (match.agent1_rating != null) {
      agent1Values.push(Number(match.agent1_rating));
    }
    if (match.agent2_rating != null) {
      agent2Values.push(Number(match.agent2_rating));
    }
  }

  const agent1Mean = average(agent1Values);
  const agent2Mean = average(agent2Values);
  return {
    agent1Mean,
    agent2Mean,
    deltaMean: agent2Mean - agent1Mean,
  };
}

function formatSpread(value) {
  const number = Number(value);
  if (Number.isNaN(number)) return "—";
  return number.toFixed(number % 1 === 0 ? 0 : 1);
}

function formatSignedDelta(value) {
  const number = Number(value);
  if (Number.isNaN(number)) return "—";
  const rounded = number.toFixed(number % 1 === 0 ? 0 : 1);
  return number > 0 ? `+${rounded}` : rounded;
}

async function loadGroup(groupKey) {
  const group = state.runGroups.find((item) => item.key === groupKey);
  if (!group) {
    return;
  }

  state.currentGroup = group;
  elements.reviewLink.href = `/?run=${encodeURIComponent(group.anchorRunId)}`;
  elements.compareLink.href = `/compare.html?anchor=${encodeURIComponent(group.anchorRunId)}`;

  const [payload, comparison] = await Promise.all([
    fetchJson(`/api/run?id=${encodeURIComponent(group.anchorRunId)}`),
    fetchJson(`/api/compare?anchor=${encodeURIComponent(group.anchorRunId)}`),
  ]);

  state.currentRun = payload;
  state.currentComparison = comparison;
  renderPromptSections(elements.promptSections, payload.prompt_sections || [], payload.prompt_snapshot_markdown || "");
  updateAnchorUrl(group.anchorRunId);
  applyFilters();
}

async function init() {
  state.runs = await fetchJson("/api/runs");
  state.runGroups = buildRunGroups(state.runs);
  renderRunGroups(state.runGroups);

  if (!state.runGroups.length) {
    elements.matrixEmpty.hidden = false;
    elements.matrixWrap.hidden = true;
    elements.tableCount.textContent = "No runs found";
    return;
  }

  const requestedRunId = queryAnchorRunId();
  const requestedGroup = requestedRunId
    ? state.runGroups.find((group) => state.runs.some((run) => run.run_id === requestedRunId && runGroupKey(run) === group.key))
    : null;
  const initialGroup = requestedGroup || state.runGroups[0];
  elements.runGroupSelect.value = initialGroup.key;
  await loadGroup(initialGroup.key);
}

elements.runGroupSelect.addEventListener("change", async (event) => {
  await loadGroup(event.target.value);
});

elements.searchBox.addEventListener("input", applyFilters);
elements.sortSelect.addEventListener("change", applyFilters);

init().catch((error) => {
  elements.matrixEmpty.hidden = false;
  elements.matrixWrap.hidden = true;
  elements.tableCount.textContent = error.message;
});
