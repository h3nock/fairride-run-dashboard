import {
  basename,
  buildRunGroups,
  fetchJson,
  formatNumber,
  formatTimestampLocal,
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
  selectedModelA: null,
  selectedModelB: null,
};

const elements = {
  runGroupSelect: document.querySelector("#run-group-select"),
  modelASelect: document.querySelector("#model-a-select"),
  modelBSelect: document.querySelector("#model-b-select"),
  reviewLink: document.querySelector("#review-link"),
  matrixLink: document.querySelector("#matrix-link"),
  runMeta: document.querySelector("#run-meta"),
  heroTitle: document.querySelector("#hero-title"),
  heroSubtitle: document.querySelector("#hero-subtitle"),
  heroCount: document.querySelector("#hero-count"),
  metricAgent1Diff: document.querySelector("#metric-agent1-diff"),
  metricAgent2Diff: document.querySelector("#metric-agent2-diff"),
  metricAvgGap: document.querySelector("#metric-avg-gap"),
  deltaBadges: document.querySelector("#delta-badges"),
  searchBox: document.querySelector("#search-box"),
  sortSelect: document.querySelector("#sort-select"),
  tableCount: document.querySelector("#table-count"),
  compareFeed: document.querySelector("#compare-feed"),
  compareEmpty: document.querySelector("#compare-empty"),
  rideCompareTemplate: document.querySelector("#ride-compare-template"),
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

function renderRunMeta(group) {
  elements.runMeta.innerHTML = `
    <div><strong>Prompt</strong>${group.promptVersion}</div>
    <div><strong>Input</strong>${basename(group.inputFile)}</div>
    <div><strong>Rows</strong>${group.rowsWritten || "—"}</div>
    <div><strong>Selection</strong>${group.selectionMode || "—"}</div>
  `;
  elements.reviewLink.href = `/?run=${encodeURIComponent(group.anchorRunId)}`;
  elements.matrixLink.href = `/matrix.html?anchor=${encodeURIComponent(group.anchorRunId)}`;
}

function ensureDistinctModelSelection() {
  const runs = uniqueRunsByModel(sortedRunsByPreference(state.currentComparison?.cohort_runs || [], state.currentComparison?.anchor_run_id));
  if (!runs.length) {
    state.selectedModelA = null;
    state.selectedModelB = null;
    return;
  }

  if (!runs.some((run) => run.run_id === state.selectedModelA)) {
    state.selectedModelA = runs[0].run_id;
  }

  if (!runs.some((run) => run.run_id === state.selectedModelB) || state.selectedModelB === state.selectedModelA) {
    const alternative = runs.find((run) => run.run_id !== state.selectedModelA);
    state.selectedModelB = alternative ? alternative.run_id : state.selectedModelA;
  }
}

function renderModelSelectors() {
  const runs = uniqueRunsByModel(sortedRunsByPreference(state.currentComparison?.cohort_runs || [], state.currentComparison?.anchor_run_id));

  elements.modelASelect.innerHTML = "";
  elements.modelBSelect.innerHTML = "";

  for (const run of runs) {
    const label = `${run.model_name || "unknown model"} · ${run.provider_name || "provider unknown"}`;

    const optionA = document.createElement("option");
    optionA.value = run.run_id;
    optionA.textContent = label;
    optionA.disabled = run.run_id === state.selectedModelB && runs.length > 1;
    elements.modelASelect.appendChild(optionA);

    const optionB = document.createElement("option");
    optionB.value = run.run_id;
    optionB.textContent = label;
    optionB.disabled = run.run_id === state.selectedModelA && runs.length > 1;
    elements.modelBSelect.appendChild(optionB);
  }

  if (state.selectedModelA) {
    elements.modelASelect.value = state.selectedModelA;
  }
  if (state.selectedModelB) {
    elements.modelBSelect.value = state.selectedModelB;
  }

  const disableSelectors = runs.length < 2;
  elements.modelASelect.disabled = disableSelectors;
  elements.modelBSelect.disabled = disableSelectors;
}

function buildPairRows() {
  const rows = state.currentComparison?.comparison_rows || [];
  return rows
    .map((row, index) => {
      const modelA = row.models.find((model) => model.run_id === state.selectedModelA);
      const modelB = row.models.find((model) => model.run_id === state.selectedModelB);
      if (!modelA || !modelB) {
        return null;
      }
      const agent1Gap = Math.abs(Number(modelA.agent1_rating) - Number(modelB.agent1_rating));
      const agent2Gap = Math.abs(Number(modelA.agent2_rating) - Number(modelB.agent2_rating));
      return {
        index,
        trip: row.trip,
        modelA,
        modelB,
        agent1Gap,
        agent2Gap,
        maxGap: Math.max(agent1Gap, agent2Gap),
      };
    })
    .filter(Boolean);
}

function sortComparator(mode) {
  switch (mode) {
    case "largest-agent1-gap":
      return (a, b) => b.agent1Gap - a.agent1Gap || a.index - b.index;
    case "largest-agent2-gap":
      return (a, b) => b.agent2Gap - a.agent2Gap || a.index - b.index;
    case "highest-charge":
      return (a, b) => Number(b.trip.rider_total_charge) - Number(a.trip.rider_total_charge);
    case "input-order":
      return (a, b) => a.index - b.index;
    case "largest-gap":
    default:
      return (a, b) => b.maxGap - a.maxGap || a.index - b.index;
  }
}

function applyFilters() {
  const query = elements.searchBox.value.trim().toLowerCase();
  let rows = buildPairRows();

  if (query) {
    rows = rows.filter((row) => {
      const haystack = [
        row.trip.service_label,
        row.trip.pickup_zone,
        row.trip.dropoff_zone,
        row.trip.pickup_borough,
        row.trip.dropoff_borough,
        row.modelA.model_name,
        row.modelB.model_name,
        row.modelA.agent1_comment,
        row.modelA.agent2_comment,
        row.modelB.agent1_comment,
        row.modelB.agent2_comment,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }

  rows.sort(sortComparator(elements.sortSelect.value));
  state.filteredRows = rows;
  renderMetrics(rows);
  renderFeed(rows);
}

function renderMetrics(rows) {
  const comparisonRuns = uniqueRunsByModel(sortedRunsByPreference(state.currentComparison?.cohort_runs || [], state.currentComparison?.anchor_run_id));
  const modelARun = comparisonRuns.find((run) => run.run_id === state.selectedModelA);
  const modelBRun = comparisonRuns.find((run) => run.run_id === state.selectedModelB);

  elements.heroTitle.textContent = modelARun && modelBRun
    ? `${modelARun.model_name} vs ${modelBRun.model_name}`
    : "Model comparison";
  elements.heroSubtitle.textContent = `${rows.length} ride(s) from ${state.currentGroup?.promptVersion || "unknown prompt"}`;
  elements.heroCount.textContent = rows.length;
  elements.metricAgent1Diff.textContent = rows.filter((row) => row.agent1Gap > 0).length;
  elements.metricAgent2Diff.textContent = rows.filter((row) => row.agent2Gap > 0).length;
  elements.metricAvgGap.textContent = formatGap(average(rows.map((row) => row.maxGap)));

  elements.deltaBadges.innerHTML = "";
  for (const [label, count] of [
    ["A1 differs", rows.filter((row) => row.agent1Gap > 0).length],
    ["A2 differs", rows.filter((row) => row.agent2Gap > 0).length],
    ["Gap ≥ 2", rows.filter((row) => row.maxGap >= 2).length],
  ]) {
    const badge = document.createElement("span");
    badge.className = "badge zero";
    badge.textContent = `${label} · ${count}`;
    elements.deltaBadges.appendChild(badge);
  }
}

function renderFeed(rows) {
  elements.compareFeed.innerHTML = "";
  elements.tableCount.textContent = `${rows.length} ride(s) shown`;

  if (!rows.length) {
    elements.compareEmpty.hidden = false;
    return;
  }
  elements.compareEmpty.hidden = true;

  for (const row of rows) {
    const fragment = elements.rideCompareTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".ride-compare-card");
    const trip = row.trip;
    const facts = fragment.querySelector(".ride-compare-facts");

    fragment.querySelector(".ride-compare-kicker").textContent = `Ride ${row.index + 1}`;
    fragment.querySelector(".ride-compare-trip").textContent = `${trip.pickup_zone} → ${trip.dropoff_zone}`;
    fragment.querySelector(".ride-compare-meta").textContent = `${trip.service_label} · ${formatNumber(trip.wait_time_mins, 1)} min wait · ${formatNumber(trip.trip_minutes, 1)} min · ${formatNumber(trip.trip_miles, 1)} mi · $${formatNumber(trip.rider_total_charge, 2)}`;

    const gapEl = fragment.querySelector(".ride-compare-gap");
    gapEl.className = `ride-compare-gap ${gapClass(row.maxGap)}`;
    gapEl.textContent = `max gap ${formatGap(row.maxGap)}`;

    for (const factText of [
      `${trip.day_context_label} · ${trip.time_context_label}`,
      `${trip.pickup_borough} → ${trip.dropoff_borough}`,
      weatherSummary(trip),
      trip.is_airport_related ? "airport related" : "not airport related",
    ]) {
      const pill = document.createElement("span");
      pill.className = "fact-pill";
      pill.textContent = factText;
      facts.appendChild(pill);
    }

    const columns = fragment.querySelectorAll(".model-column");
    fillModelColumn(columns[0], row.modelA);
    fillModelColumn(columns[1], row.modelB);

    if (row.maxGap >= 2) {
      card.classList.add("ride-compare-card-strong");
    }

    elements.compareFeed.appendChild(fragment);
  }
}

function fillModelColumn(column, model) {
  column.querySelector(".model-column-title").textContent = model.model_name || "unknown model";

  const pills = column.querySelectorAll(".rating-pill");
  pills[0].textContent = `Rating ${model.agent1_rating}`;
  pills[1].textContent = `Rating ${model.agent2_rating}`;

  const comments = column.querySelectorAll(".model-agent-comment");
  comments[0].textContent = model.agent1_comment || "";
  comments[1].textContent = model.agent2_comment || "";
}

function weatherSummary(row) {
  const parts = [`${formatNumber(row.pickup_temp_c, 1)}°C`, `${formatNumber(row.pickup_precip_mm, 1)} mm precip`];
  if (row.pickup_is_rain) parts.push("rain");
  if (row.pickup_is_snow) parts.push("snow");
  parts.push(`${formatNumber(row.pickup_wind_kph, 1)} kph wind`);
  return parts.join(" · ");
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + Number(value), 0) / values.length;
}

function formatGap(value) {
  const number = Number(value);
  if (Number.isNaN(number)) return "—";
  return number.toFixed(number % 1 === 0 ? 0 : 1);
}

function gapClass(value) {
  if (value >= 2) return "delta-negative";
  if (value > 0) return "delta-positive";
  return "delta-zero";
}

async function loadGroup(groupKey) {
  const group = state.runGroups.find((item) => item.key === groupKey);
  if (!group) {
    return;
  }
  state.currentGroup = group;
  renderRunMeta(group);

  const [payload, comparison] = await Promise.all([
    fetchJson(`/api/run?id=${encodeURIComponent(group.anchorRunId)}`),
    fetchJson(`/api/compare?anchor=${encodeURIComponent(group.anchorRunId)}`),
  ]);

  state.currentRun = payload;
  state.currentComparison = comparison;
  ensureDistinctModelSelection();
  renderPromptSections(elements.promptSections, payload.prompt_sections || [], payload.prompt_snapshot_markdown || "");
  renderModelSelectors();
  updateAnchorUrl(group.anchorRunId);
  applyFilters();
}

async function init() {
  state.runs = await fetchJson("/api/runs");
  state.runGroups = buildRunGroups(state.runs);
  renderRunGroups(state.runGroups);

  if (!state.runGroups.length) {
    elements.heroTitle.textContent = "No runs found";
    elements.heroSubtitle.textContent = "Generate FairRide dual-agent runs and refresh this page.";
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

elements.modelASelect.addEventListener("change", (event) => {
  state.selectedModelA = event.target.value;
  ensureDistinctModelSelection();
  renderModelSelectors();
  applyFilters();
});

elements.modelBSelect.addEventListener("change", (event) => {
  state.selectedModelB = event.target.value;
  ensureDistinctModelSelection();
  renderModelSelectors();
  applyFilters();
});

elements.searchBox.addEventListener("input", applyFilters);
elements.sortSelect.addEventListener("change", applyFilters);

init().catch((error) => {
  elements.heroTitle.textContent = "Comparison failed to load";
  elements.heroSubtitle.textContent = error.message;
});
