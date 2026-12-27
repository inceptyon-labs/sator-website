import { draft, onDraft } from "./home";
import { Screen } from "./screen";

const root = document.querySelector<HTMLElement>("[data-review]")!;
const find = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
const screen = new Screen(root.querySelector<HTMLElement>("[data-stage=review]")!);
const steps = [...root.querySelectorAll<HTMLElement>("[data-step]")];
const apply = find<HTMLButtonElement>("apply");
const undo = find<HTMLButtonElement>("undo");
const wrong = find<HTMLInputElement>("wrong");
const result = find("result");
const shownRows = 7;

let run = 0;
let isApplied = false;

function list() {
  const { changes, isExample } = draft();
  find("source").textContent = isExample ? "An example draft" : "Your draft from the top of this page";
  const rows = changes.slice(0, changes.length > shownRows + 1 ? shownRows : changes.length).map(({ what, detail }) => {
    const row = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = what;
    const more = document.createElement("span");
    more.textContent = detail;
    row.append(name, more);
    return row;
  });
  if (rows.length < changes.length) {
    const rest = document.createElement("li");
    rest.textContent = `and ${changes.length - rows.length} more`;
    rows.push(rest);
  }
  find("changes").replaceChildren(...rows);
  find("count").textContent = changes.length === 1 ? "1 change" : `${changes.length} changes`;
}

function reset(instant = false) {
  run++;
  isApplied = false;
  screen.show(draft().start, { instant });
  for (const step of steps) step.dataset.step = "waiting";
  result.textContent = "";
  apply.hidden = false;
  apply.disabled = false;
  undo.hidden = true;
}

const pause = (seconds: number) => new Promise((done) => setTimeout(done, seconds * 1000));

apply.addEventListener("click", async () => {
  const current = ++run;
  const { start, now } = draft();
  const isWrong = wrong.checked;
  apply.disabled = true;
  result.textContent = "";
  for (const step of steps) step.dataset.step = "waiting";
  for (const [index, step] of steps.entries()) {
    step.dataset.step = "running";
    if (index === 1) {
      // The phone keeps some apps where they were.
      const cells = now.folders || !isWrong ? now.cells : now.cells.map((name, cell) => (cell % 5 === 0 ? start.cells[cell] : name));
      const isWhole = new Set(cells).size === new Set(now.cells).size;
      screen.show(isWhole ? { ...now, cells } : now);
    }
    await pause(index === 1 ? 0.9 : 0.6);
    if (current !== run) return;
    step.dataset.step = index === 2 && isWrong ? "failed" : "done";
  }
  apply.disabled = false;
  if (isWrong) {
    screen.show(start);
    result.textContent = "The phone didn't show what was sent, so Sator wrote the saved layout back.";
    return;
  }
  isApplied = true;
  result.textContent = "The phone shows exactly what was sent.";
  const hadFocus = document.activeElement === apply;
  apply.hidden = true;
  undo.hidden = false;
  if (hadFocus) undo.focus({ preventScroll: true });
});

undo.addEventListener("click", () => {
  const hadFocus = document.activeElement === undo;
  reset();
  result.textContent = "The layout from before is back.";
  if (hadFocus) apply.focus({ preventScroll: true });
});

onDraft(() => {
  list();
  reset(true);
});
new ResizeObserver(() => {
  if (screen.layout) screen.show(isApplied ? draft().now : draft().start, { instant: true });
}).observe(screen.stage);

list();
reset(true);
root.toggleAttribute("data-live", true);
