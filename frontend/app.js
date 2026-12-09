/* AI Proctor — dashboard logic (vanilla JS, no dependencies). */

const state = { problems: PROBLEMS, current: 0 };

const els = {
  select: document.getElementById("problem-select"),
  summary: document.getElementById("class-summary"),
  ruleNote: document.getElementById("rule-note"),
  body: document.getElementById("scan-body"),
  panel: document.getElementById("panel"),
  panelProblem: document.getElementById("panel-problem"),
  panelStudent: document.getElementById("panel-student"),
  panelChecks: document.getElementById("panel-checks"),
  panelReport: document.getElementById("panel-report"),
  close: document.getElementById("panel-close"),
  runId: document.getElementById("run-id")
};

const pct = (n) => (n * 100).toFixed(0) + "%";

function tagStack(flags) {
  if (!flags || !flags.length) return '<span class="tag tag--plain">—</span>';
  return flags.map((f) => {
    const cls = f === "copy" ? "tag--red" : f === "same bug" ? "tag--amber" : "tag--red";
    return `<span class="tag ${cls} tag--stack">${f}</span>`;
  }).join("");
}

function renderSelect() {
  els.select.innerHTML = state.problems
    .map((p, i) => `<option value="${i}">${p.title}</option>`)
    .join("");
}

function renderSummary(p) {
  const flagged = p.students.filter((s) => s.flags.length).length;
  els.summary.innerHTML =
    `<strong>${p.submissions}</strong> submissions · ` +
    `<strong style="color:var(--red)">${flagged}</strong> flagged · run ${p.run}`;
  els.ruleNote.textContent = p.rule;
  els.runId.textContent = `Run #${p.run}`;
}

function renderTable(p) {
  els.body.innerHTML = p.students.map((s) => {
    const isFlag = s.flags.length > 0;
    const cls = isFlag ? "is-flag" : "is-clear";
    return `
      <tr class="${cls}">
        <td class="col-student">${s.name}<span class="student-id">submission ${s.name}.py</span></td>
        <td class="num pct">${s.match ? s.match.who + " · " + pct(s.match.sim) : "—"}</td>
        <td class="num">${s.bug || "—"}</td>
        <td class="num pct">${pct(s.ref)}</td>
        <td class="num">${s.style.toFixed(2)}</td>
        <td>
          ${isFlag
            ? `<span class="disposition disposition--flag">FLAG → agent</span>`
            : `<span class="disposition disposition--clear">clear</span>`}
        </td>
        <td class="row-action">
          <button class="btn-detail" data-student="${s.name}" aria-label="details for ${s.name}">Inspect</button>
        </td>
      </tr>`;
  }).join("");
}

function renderPanel(s) {
  els.panelProblem.textContent = state.problems[state.current].title;
  els.panelStudent.textContent = `${s.name} — submission`;
  const checks = [
    { label: "Top classmate match", value: s.match ? pct(s.match.sim) : "—", foot: s.match ? "vs " + s.match.who : "no pairwise hit" },
    { label: "Shared wrong answers", value: s.bug || "none", foot: s.bug ? "same faulty output on shared tests" : "no identical bug signature" },
    { label: "AI reference coverage", value: pct(s.ref), foot: "closest AI-generated solution" },
    { label: "Heuristic AI-style score", value: s.style.toFixed(2), foot: "0–1, flagged above 0.55" }
  ];
  els.panelChecks.innerHTML = checks.map((c) => `
    <div class="check-card">
      <div class="check-card__label">${c.label}</div>
      <div class="check-card__value">${c.value}</div>
      <div class="check-card__foot">${c.foot}</div>
    </div>`).join("");

  const reasons = s.flags.length ? s.flags.join(", ") : "none";
  els.panelReport.textContent =
    `This submission ${s.flags.length ? "was flagged on: " + reasons + ". " : "passed all cheap checks. "}` +
    `The agent should take a closer look and the final decision belongs to a human reviewer.`;
  els.panel.hidden = false;
  els.panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function bind() {
  els.select.addEventListener("change", () => {
    state.current = Number(els.select.value);
    const p = state.problems[state.current];
    renderSummary(p);
    renderTable(p);
    els.panel.hidden = true;
    els.select.blur();
  });

  els.body.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-detail");
    if (!btn) return;
    const p = state.problems[state.current];
    const s = p.students.find((x) => x.name === btn.dataset.student);
    if (s) renderPanel(s);
  });

  els.close.addEventListener("click", () => { els.panel.hidden = true; });
}

function init() {
  renderSelect();
  const p = state.problems[0];
  renderSummary(p);
  renderTable(p);
  bind();
}

document.addEventListener("DOMContentLoaded", init);
