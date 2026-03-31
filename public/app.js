import {
  escapeHtml,
  fetchJson,
  formatNumber,
  formatSigned,
  formatTimestampLocal,
  renderPromptSections,
  wirePromptModal,
} from "./common.js";

const state = {
  runs: [],
  currentRun: null,
  filteredRows: [],
  selectedRowIndex: null,
};

const elements = {
  runSelect: document.querySelector("#run-select"),
  compareLink: document.querySelector("#compare-link"),
  matrixLink: document.querySelector("#matrix-link"),
  runMeta: document.querySelector("#run-meta"),
  heroTitle: document.querySelector("#hero-title"),
  heroSubtitle: document.querySelector("#hero-subtitle"),
  heroCount: document.querySelector("#hero-count"),
  metricAgent1: document.querySelector("#metric-agent1"),
  metricAgent2: document.querySelector("#metric-agent2"),
  metricDelta: document.querySelector("#metric-delta"),
  deltaBadges: document.querySelector("#delta-badges"),
  deltaFilter: document.querySelector("#delta-filter"),
  searchBox: document.querySelector("#search-box"),
  sortSelect: document.querySelector("#sort-select"),
  tableCount: document.querySelector("#table-count"),
  rideList: document.querySelector("#ride-list"),
  rideItemTemplate: document.querySelector("#ride-item-template"),
  inspector: document.querySelector("#inspector"),
  inspectorEmpty: document.querySelector("#inspector-empty"),
  inspectorService: document.querySelector("#inspector-service"),
  inspectorTrip: document.querySelector("#inspector-trip"),
  inspectorDelta: document.querySelector("#inspector-delta"),
  inspectorSummary: document.querySelector("#inspector-summary"),
  inspectorContext: document.querySelector("#inspector-context"),
  agent1Pill: document.querySelector("#agent1-pill"),
  agent2Pill: document.querySelector("#agent2-pill"),
  agent1Comment: document.querySelector("#agent1-comment"),
  agent2Comment: document.querySelector("#agent2-comment"),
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

function queryRunId() {
  return new URLSearchParams(window.location.search).get("run");
}

function updateRunUrl(runId) {
  const url = new URL(window.location.href);
  url.searchParams.set("run", runId);
  window.history.replaceState({}, "", url);
}

function renderRuns(runs) {
  elements.runSelect.innerHTML = "";
  for (const run of runs) {
    const option = document.createElement("option");
    option.value = run.run_id;
    option.textContent = `${formatTimestampLocal(run.run_timestamp_utc)} · ${run.model_name || "unknown model"} · ${run.prompt_version || "unknown prompt"}`;
    elements.runSelect.appendChild(option);
  }
}

function renderRunMeta(run) {
  elements.runMeta.innerHTML = `
    <div><strong>Model</strong>${escapeHtml(run.model_name || "—")}</div>
    <div><strong>Prompt</strong>${escapeHtml(run.prompt_version || "—")}</div>
    <div><strong>Rows</strong>${escapeHtml(run.rows_written || "—")}</div>
    <div><strong>Timestamp</strong>${escapeHtml(formatTimestampLocal(run.run_timestamp_utc))}</div>
  `;
  elements.compareLink.href = `/compare.html?anchor=${encodeURIComponent(run.run_id)}`;
  elements.matrixLink.href = `/matrix.html?anchor=${encodeURIComponent(run.run_id)}`;
}

function renderMetrics(payload) {
  const metadata = payload.metadata || {};
  const metrics = payload.metrics || {};

  elements.heroTitle.textContent = metadata.model_name || "Run Review";
  elements.heroSubtitle.textContent = `${metadata.prompt_version || "unknown prompt"} · ${formatTimestampLocal(metadata.run_timestamp_utc)}`;
  elements.heroCount.textContent = metrics.row_count ?? 0;
  elements.metricAgent1.textContent = formatMetric(metrics.agent1_mean);
  elements.metricAgent2.textContent = formatMetric(metrics.agent2_mean);
  elements.metricDelta.textContent = formatSignedMetric(metrics.delta_mean);

  const grouped = { positive: 0, zero: 0, negative: 0 };
  for (const bucket of metrics.delta_counts || []) {
    if (bucket.delta > 0) grouped.positive += bucket.count;
    else if (bucket.delta < 0) grouped.negative += bucket.count;
    else grouped.zero += bucket.count;
  }

  elements.deltaBadges.innerHTML = "";
  for (const [label, count, className] of [
    ["Agent 2 higher", grouped.positive, "positive"],
    ["No change", grouped.zero, "zero"],
    ["Agent 2 lower", grouped.negative, "negative"],
  ]) {
    const badge = document.createElement("span");
    badge.className = `badge ${className}`;
    badge.textContent = `${label} · ${count}`;
    elements.deltaBadges.appendChild(badge);
  }
}

function applyFilters() {
  if (!state.currentRun) return;

  const deltaMode = elements.deltaFilter.value;
  const query = elements.searchBox.value.trim().toLowerCase();
  const sortMode = elements.sortSelect.value;

  let rows = [...state.currentRun.rows];

  rows = rows.filter((row) => {
    const delta = Number(row.agent_rating_delta);
    if (deltaMode === "positive" && delta <= 0) return false;
    if (deltaMode === "zero" && delta !== 0) return false;
    if (deltaMode === "negative" && delta >= 0) return false;

    if (!query) return true;
    const haystack = [
      row.service_label,
      row.pickup_zone,
      row.dropoff_zone,
      row.pickup_borough,
      row.dropoff_borough,
      row.agent1_comment,
      row.agent2_comment,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });

  rows.sort(sortComparator(sortMode));
  state.filteredRows = rows;
  renderRideList(rows);

  if (!rows.length) {
    state.selectedRowIndex = null;
    renderInspector(null);
    return;
  }

  if (state.selectedRowIndex == null || !rows.some((row) => row.__index === state.selectedRowIndex)) {
    state.selectedRowIndex = rows[0].__index;
  }

  const selectedRow = rows.find((row) => row.__index === state.selectedRowIndex) ?? rows[0];
  state.selectedRowIndex = selectedRow.__index;
  renderInspector(selectedRow);
}

function sortComparator(mode) {
  switch (mode) {
    case "largest-agent2-decrease":
      return (a, b) => Number(a.agent_rating_delta) - Number(b.agent_rating_delta);
    case "highest-agent1":
      return (a, b) => Number(b.agent1_rating) - Number(a.agent1_rating);
    case "highest-agent2":
      return (a, b) => Number(b.agent2_rating) - Number(a.agent2_rating);
    case "highest-charge":
      return (a, b) => Number(b.rider_total_charge) - Number(a.rider_total_charge);
    case "input-order":
      return (a, b) => Number(a.__index) - Number(b.__index);
    case "largest-agent2-increase":
    default:
      return (a, b) => Number(b.agent_rating_delta) - Number(a.agent_rating_delta);
  }
}

function renderRideList(rows) {
  elements.rideList.innerHTML = "";
  elements.tableCount.textContent = `${rows.length} ride(s) shown`;

  for (const row of rows) {
    const fragment = elements.rideItemTemplate.content.cloneNode(true);
    const button = fragment.querySelector(".ride-item");
    const delta = Number(row.agent_rating_delta);

    fragment.querySelector(".ride-item-trip").textContent = `${row.pickup_zone} → ${row.dropoff_zone}`;
    const deltaEl = fragment.querySelector(".ride-item-delta");
    deltaEl.className = `ride-item-delta ${deltaPillClass(delta)}`;
    deltaEl.textContent = `Δ ${formatSigned(delta)}`;
    fragment.querySelector(".ride-item-meta").textContent = `${row.service_label} · ${formatNumber(row.wait_time_mins, 1)} min wait · ${formatNumber(row.trip_minutes, 1)} min · $${formatNumber(row.rider_total_charge, 2)}`;
    fragment.querySelector(".ride-item-ratings").innerHTML = `
      <span class="ride-score-label">Agent 1:</span>
      <span class="ride-score-value">${escapeHtml(row.agent1_rating)}</span>
      <span class="ride-score-separator">·</span>
      <span class="ride-score-label">Agent 2:</span>
      <span class="ride-score-value">${escapeHtml(row.agent2_rating)}</span>
    `;

    button.dataset.rowIndex = String(row.__index);
    if (row.__index === state.selectedRowIndex) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      state.selectedRowIndex = row.__index;
      renderRideList(state.filteredRows);
      renderInspector(row);
    });

    elements.rideList.appendChild(fragment);
  }
}

function renderInspector(row) {
  if (!row) {
    elements.inspector.hidden = true;
    elements.inspectorEmpty.hidden = false;
    return;
  }

  elements.inspector.hidden = false;
  elements.inspectorEmpty.hidden = true;
  elements.inspectorService.textContent = `${row.service_label} · ${row.pickup_borough} → ${row.dropoff_borough}`;
  elements.inspectorTrip.textContent = `${row.pickup_zone} → ${row.dropoff_zone}`;
  elements.inspectorDelta.className = `delta-pill ${deltaPillClass(row.agent_rating_delta)}`;
  elements.inspectorDelta.textContent = `Δ ${formatSigned(row.agent_rating_delta)}`;

  renderFacts(elements.inspectorSummary, [
    ["Wait", `${formatNumber(row.wait_time_mins, 1)} min`],
    ["Trip", `${formatNumber(row.trip_minutes, 1)} min · ${formatNumber(row.trip_miles, 1)} mi`],
    ["Total charge", `$${formatNumber(row.rider_total_charge, 2)}`],
    ["Extra fees", `$${formatNumber(row.extra_fees_amount, 2)}`],
    ["Service", row.service_label],
  ]);

  renderFacts(elements.inspectorContext, [
    ["Day / time", `${row.day_context_label} · ${row.time_context_label}`],
    ["Weather", weatherSummary(row)],
    ["Airport related", row.is_airport_related ? "Yes" : "No"],
    ["Pickup", `${row.pickup_zone}, ${row.pickup_borough}`],
    ["Dropoff", `${row.dropoff_zone}, ${row.dropoff_borough}`],
  ]);

  elements.agent1Pill.textContent = `Rating ${row.agent1_rating}`;
  elements.agent2Pill.textContent = `Rating ${row.agent2_rating}`;
  elements.agent1Comment.textContent = row.agent1_comment || "";
  elements.agent2Comment.textContent = row.agent2_comment || "";
}

function renderFacts(container, rows) {
  container.innerHTML = "";
  for (const [label, value] of rows) {
    const fact = document.createElement("div");
    fact.className = "fact-row";
    fact.innerHTML = `
      <span class="fact-label">${escapeHtml(label)}</span>
      <span class="fact-value">${escapeHtml(value)}</span>
    `;
    container.appendChild(fact);
  }
}

function weatherSummary(row) {
  const parts = [`${formatNumber(row.pickup_temp_c, 1)}°C`, `${formatNumber(row.pickup_precip_mm, 1)} mm precip`];
  if (row.pickup_is_rain) parts.push("rain");
  if (row.pickup_is_snow) parts.push("snow");
  parts.push(`${formatNumber(row.pickup_wind_kph, 1)} kph wind`);
  return parts.join(" · ");
}

function formatMetric(value) {
  return value == null ? "—" : Number(value).toFixed(2);
}

function formatSignedMetric(value) {
  if (value == null) return "—";
  return formatSigned(Number(value).toFixed(2));
}

function deltaPillClass(delta) {
  const number = Number(delta);
  if (number > 0) return "delta-positive";
  if (number < 0) return "delta-negative";
  return "delta-zero";
}

async function loadRun(runId) {
  const payload = await fetchJson(`/api/run?id=${encodeURIComponent(runId)}`);
  payload.rows = payload.rows.map((row, index) => ({ ...row, __index: index }));
  state.currentRun = payload;
  state.selectedRowIndex = payload.rows[0]?.__index ?? null;
  renderMetrics(payload);
  renderPromptSections(elements.promptSections, payload.prompt_sections || [], payload.prompt_snapshot_markdown || "");
  updateRunUrl(runId);
  applyFilters();
}

async function init() {
  state.runs = await fetchJson("/api/runs");
  renderRuns(state.runs);

  if (!state.runs.length) {
    elements.heroTitle.textContent = "No runs found";
    elements.heroSubtitle.textContent = "Generate a FairRide dual-agent run and refresh this page.";
    return;
  }

  const requestedRun = queryRunId();
  const initialRun = state.runs.find((run) => run.run_id === requestedRun) || state.runs[0];
  elements.runSelect.value = initialRun.run_id;
  renderRunMeta(initialRun);
  await loadRun(initialRun.run_id);
}

elements.runSelect.addEventListener("change", async (event) => {
  const run = state.runs.find((item) => item.run_id === event.target.value);
  if (!run) return;
  renderRunMeta(run);
  await loadRun(run.run_id);
});

elements.deltaFilter.addEventListener("change", applyFilters);
elements.searchBox.addEventListener("input", applyFilters);
elements.sortSelect.addEventListener("change", applyFilters);

init().catch((error) => {
  elements.heroTitle.textContent = "Dashboard failed to load";
  elements.heroSubtitle.textContent = error.message;
});
