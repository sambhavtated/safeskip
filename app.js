// Connects the page to the maths in planner.js.
//
// All the data lives in one object called `state`. Every action follows the
// same path: change the state, save it, then draw the page again.

const STORAGE_KEY = "safeskip";
const byId = (id) => document.getElementById(id);

let state = load();
let previousState = null; // a copy of the state before the last change, for Undo

// ---------- Saving in the browser ----------

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.subjects)) return saved;
  } catch (error) {
    // Storage is blocked or damaged, so start with an empty list.
  }
  return { target: 75, subjects: [] };
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    // The app still works, it just will not remember the data next time.
  }
}

// Runs one change, remembering the old state so it can be undone.
function update(change) {
  previousState = JSON.parse(JSON.stringify(state));
  change();
  save();
  render();
}

// ---------- Drawing the page ----------

// Text is added with textContent, never innerHTML, so whatever a user types
// is displayed as text and can never run as code.
function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

const classes = (n) => `${n} ${n === 1 ? "class" : "classes"}`;
const showPercent = (value) => (value === null ? "No classes yet" : `${(Math.floor(value * 10) / 10)}%`);

function advice(subject) {
  const { attended, held } = subject;
  const target = state.target;
  if (held === 0) return "Mark your first class to begin.";
  if (!isSafe(attended, held, target)) {
    const needed = classesToAttend(attended, held, target);
    return needed === Infinity
      ? "100% is no longer possible."
      : `Attend the next ${classes(needed)} to reach ${target}%.`;
  }
  const spare = classesCanMiss(attended, held, target);
  return spare === 0
    ? "Do not miss the next class."
    : `You can miss the next ${classes(spare)}.`;
}

function status(subject) {
  if (subject.held === 0) return "new";
  if (!isSafe(subject.attended, subject.held, state.target)) return "low";
  return classesCanMiss(subject.attended, subject.held, state.target) === 0 ? "edge" : "safe";
}

function makeButton(action, index, text, label) {
  const button = make("button", action, text);
  button.type = "button";
  button.dataset.action = action;
  button.dataset.index = index;
  button.setAttribute("aria-label", label);
  return button;
}

function makeSubject(subject, index, planned) {
  const { name, attended, held } = subject;
  const percent = percentage(attended, held);
  const item = make("li", `subject ${status(subject)}`);

  const top = make("div", "top");
  top.append(make("h3", "", name), make("p", "percent", showPercent(percent)));

  // The bar shows attendance. The thin line on it marks the target.
  const bar = make("div", "bar");
  bar.setAttribute("aria-hidden", "true");
  const fill = make("span", "fill");
  fill.style.width = `${percent || 0}%`;
  const mark = make("span", "mark");
  mark.style.left = `${state.target}%`;
  bar.append(fill, mark);

  const text = make("div", "text");
  text.append(make("p", "advice", advice(subject)));
  text.append(make("p", "count", `${attended} attended out of ${held}`));
  if (planned > 0) {
    const after = showPercent(percentage(attended, held + planned));
    const safe = isSafe(attended, held + planned, state.target);
    text.append(make("p", "plan", `After missing ${planned}: ${after}, ${safe ? "still safe" : `below ${state.target}%`}`));
  }

  const buttons = make("div", "buttons");
  buttons.append(
    makeButton("present", index, "Present", `Mark present in ${name}`),
    makeButton("absent", index, "Absent", `Mark absent in ${name}`),
    makeButton("remove", index, "Remove", `Remove ${name}`)
  );

  const bottom = make("div", "bottom");
  bottom.append(text, buttons);
  item.append(top, bar, bottom);
  return item;
}

function render() {
  const planned = Math.max(0, Math.floor(Number(byId("planned").value) || 0));
  const { subjects, target } = state;

  byId("subjects").replaceChildren(...subjects.map((s, i) => makeSubject(s, i, planned)));
  byId("empty").hidden = subjects.length > 0;
  byId("list").hidden = subjects.length === 0;
  byId("undo").hidden = previousState === null;

  const attended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const held = subjects.reduce((sum, s) => sum + s.held, 0);
  const low = subjects.filter((s) => !isSafe(s.attended, s.held, target)).length;
  byId("overall").textContent = showPercent(percentage(attended, held));
  byId("summary").textContent = low === 0
    ? `Every subject is at ${target}% or above.`
    : `${low} of ${subjects.length} subjects below ${target}%.`;
}

// ---------- Reacting to the user ----------

byId("form").addEventListener("submit", (event) => {
  event.preventDefault(); // stop the browser from reloading the page
  const name = byId("name").value.trim();
  const attended = byId("attended").value === "" ? NaN : Number(byId("attended").value);
  const held = byId("held").value === "" ? NaN : Number(byId("held").value);

  const error = validateSubject(name, attended, held);
  byId("message").textContent = error;
  if (error) return;

  update(() => {
    const existing = state.subjects.find((s) => s.name.toLowerCase() === name.toLowerCase());
    if (existing) Object.assign(existing, { attended, held });
    else state.subjects.push({ name, attended, held });
  });
  byId("form").reset();
  byId("name").focus();
});

// One listener on the whole list handles the buttons of every subject.
byId("subjects").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const { action, index } = button.dataset;

  update(() => {
    const subject = state.subjects[index];
    if (action === "present") { subject.attended += 1; subject.held += 1; }
    if (action === "absent") subject.held += 1;
    if (action === "remove") state.subjects.splice(index, 1);
  });

  // The buttons were redrawn, so put keyboard focus back where it was.
  const same = byId("subjects").querySelector(`[data-action="${action}"][data-index="${index}"]`);
  (same || byId("undo")).focus();
});

byId("undo").addEventListener("click", () => {
  if (!previousState) return;
  state = previousState;
  previousState = null;
  byId("target").value = state.target;
  save();
  render();
});

byId("target").addEventListener("change", () => {
  const typed = Math.round(Number(byId("target").value)) || 75;
  const target = Math.min(100, Math.max(1, typed));
  byId("target").value = target;
  if (target !== state.target) update(() => { state.target = target; });
});

byId("planned").addEventListener("input", render);

byId("sample").addEventListener("click", () => {
  update(() => {
    state.subjects = [
      { name: "Mathematics", attended: 34, held: 40 },
      { name: "Data Structures", attended: 27, held: 36 },
      { name: "Physics", attended: 20, held: 30 },
    ];
  });
});

byId("target").value = state.target;
render();
