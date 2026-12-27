import { inView } from "motion";
import { columns, crooked } from "../data/apps";
import { byColor, byName, changes, inFolders, isSame, moved, perPage, startLayout, type Layout } from "./layout";
import { Screen, to, type Tile } from "./screen";

const stage = document.querySelector<HTMLElement>("[data-stage=hero]")!;
const status = document.querySelector<HTMLElement>("[data-status]")!;
const buttons = [...document.querySelectorAll<HTMLButtonElement>("[data-arrange]")];
const screen = new Screen(stage);
const hint = status.textContent!;

let pageCount = screen.pageCount;
let start = startLayout(pageCount);
let layout = start;

const listeners: (() => void)[] = [];
/** The draft for the review below: the visitor's own, or an example until there is one. */
export function draft() {
  const isExample = isSame(start, layout);
  const now = isExample ? inFolders(start) : layout;
  return { start, now, isExample, changes: changes(start, now) };
}
export function onDraft(listener: () => void) {
  listeners.push(listener);
}

const spot = (cell: number) =>
  `page ${Math.floor(cell / perPage) + 1}, row ${Math.floor((cell % perPage) / columns) + 1}, spot ${(cell % columns) + 1}`;

function label() {
  const first = layout.cells.find((name) => name !== null);
  const current = [...screen.tiles.values()].find((tile) => tile.element.tabIndex === 0)?.name;
  const focusable = layout.cells.includes(current ?? "") ? current : first;
  layout.cells.forEach((name, cell) => {
    if (name === null) return;
    const { element } = screen.tiles.get(name)!;
    const folder = layout.folders?.find((folder) => folder.apps.includes(name));
    element.setAttribute("aria-label", folder ? `${name}, in the folder ${folder.name}` : `${name}, ${spot(cell)}`);
    element.tabIndex = !folder && name === focusable ? 0 : -1;
    element.inert = folder !== undefined && folder.name !== screen.open;
  });
}

/** The crooked app asks to be dragged until the visitor moves or sorts something. */
function stopInviting() {
  stage.removeAttribute("data-inviting");
}

function set(next: Layout, pressed: string | null, message: string, instant = false) {
  if (!isSame(start, next)) stopInviting();
  layout = next;
  screen.show(layout, { instant, isStart: isSame(start, layout) });
  for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.arrange === pressed));
  status.textContent = message;
  label();
  for (const listener of listeners) listener();
}

const count = () => layout.cells.filter((name) => name !== null).length;

const arrange: Record<string, () => void> = {
  name: () => set(byName(layout), "name", `${count()} apps from A to Z.`),
  color: () => set(byColor(layout), "color", "Each page sorted by color."),
  folders: () => {
    screen.open = null;
    const next = inFolders(layout);
    set(next, "folders", `${count()} apps in ${next.folders!.length} folders. Open one.`);
  },
  start: () => set(start, null, hint),
};
for (const button of buttons) button.addEventListener("click", () => arrange[button.dataset.arrange!]());

// Folders

let opener: HTMLElement | null = null;
function openFolder(name: string | null) {
  screen.open = name;
  screen.show(layout);
  label();
  if (name) {
    status.textContent = `The folder ${name}.`;
    stage.querySelector<HTMLElement>("[data-close]")!.focus({ preventScroll: true });
  } else {
    opener?.focus({ preventScroll: true });
  }
}
stage.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const folder = target.closest<HTMLElement>("[data-folder]");
  if (folder && layout.folders) {
    opener = folder;
    openFolder(layout.folders[Number(folder.dataset.folder)].name);
  } else if (target.closest("[data-close]")) {
    openFolder(null);
  }
});

// Dragging

interface Drag {
  tile: Tile;
  from: number;
  cells: Layout["cells"];
  to: number;
  pointer: number;
  origin: { x: number; y: number };
  grabbed: { x: number; y: number };
}
let drag: Drag | null = null;
let pending: { tile: Tile; event: PointerEvent; timer?: number } | null = null;

function begin({ tile, event }: { tile: Tile; event: PointerEvent }, x: number, y: number) {
  const from = layout.cells.indexOf(tile.name);
  stopInviting();
  tile.x.stop();
  tile.y.stop();
  drag = {
    tile, from, to: from, cells: layout.cells, pointer: event.pointerId,
    origin: { x: tile.x.get(), y: tile.y.get() }, grabbed: { x, y },
  };
  stage.setPointerCapture(event.pointerId);
  tile.element.style.zIndex = "10";
  tile.element.toggleAttribute("data-held", true);
  to(tile.scale, 1.14);
  to(tile.rotate, 0);
}

function forget() {
  clearTimeout(pending?.timer);
  pending = null;
}

stage.addEventListener("pointerdown", (event) => {
  const element = (event.target as HTMLElement).closest<HTMLElement>("[data-app]");
  if (!element || event.button !== 0 || layout.folders || drag) return;
  const tile = screen.tiles.get(element.dataset.app!)!;
  pending = { tile, event };
  // A finger that moves at once is scrolling the page.
  if (event.pointerType === "touch") {
    pending.timer = window.setTimeout(() => {
      if (pending) begin(pending, event.clientX, event.clientY);
      forget();
    }, 220);
  }
});

stage.addEventListener("pointermove", (event) => {
  if (pending) {
    const distance = Math.hypot(event.clientX - pending.event.clientX, event.clientY - pending.event.clientY);
    if (event.pointerType === "touch" ? distance > 8 : distance > 4) {
      if (event.pointerType !== "touch") begin(pending, pending.event.clientX, pending.event.clientY);
      forget();
    }
  }
  if (!drag || event.pointerId !== drag.pointer) return;
  drag.tile.x.set(drag.origin.x + event.clientX - drag.grabbed.x);
  drag.tile.y.set(drag.origin.y + event.clientY - drag.grabbed.y);
  const over = screen.cellUnder(drag.tile);
  if (over === drag.to) return;
  drag.to = over;
  layout = { cells: moved(drag.cells, drag.from, over), folders: null };
  screen.show(layout, { except: drag.tile.name });
});

function drop(cells: Layout["cells"] | null) {
  forget();
  if (!drag) return;
  const { tile, from, to: cell } = drag;
  drag = null;
  tile.element.toggleAttribute("data-held", false);
  const isMoved = cells !== null && cell !== from;
  set({ cells: cells ?? layout.cells, folders: null }, null,
    isMoved ? `${tile.name} is on ${spot(cell)}.` : `${tile.name} stayed where it was.`);
  to(tile.rotate, 0);
}
stage.addEventListener("pointerup", () => drop(drag && layout.cells));
stage.addEventListener("pointercancel", () => drop(drag && drag.cells));
stage.addEventListener("touchmove", (event) => { if (drag) event.preventDefault(); }, { passive: false });
stage.addEventListener("contextmenu", (event) => { if (drag || pending) event.preventDefault(); });

// The keyboard

let held: { name: string; before: Layout } | null = null;

function release(isKept: boolean) {
  if (!held) return;
  const { name, before } = held;
  held = null;
  const tile = screen.tiles.get(name)!;
  tile.element.toggleAttribute("data-held", false);
  set(isKept ? layout : before, null, isKept ? `${name} is on ${spot(layout.cells.indexOf(name))}.` : `${name} went back.`);
}

stage.addEventListener("focusout", (event) => {
  if (held && event.relatedTarget !== event.target) release(true);
});

stage.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && screen.open) return openFolder(null);
  const name = (event.target as HTMLElement).closest<HTMLElement>("[data-app]")?.dataset.app;
  if (!name || layout.folders) return;
  const cell = layout.cells.indexOf(name);
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    if (held) return release(true);
    held = { name, before: layout };
    stopInviting();
    const tile = screen.tiles.get(name)!;
    tile.element.toggleAttribute("data-held", true);
    tile.element.style.zIndex = "10";
    to(tile.scale, 1.14);
    to(tile.rotate, 0);
    status.textContent = `${name} picked up. Arrow keys move it, Space puts it down, Esc puts it back.`;
    return;
  }
  if (event.key === "Escape" && held) return release(false);
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[event.key];
  if (step === undefined) return;
  event.preventDefault();
  if (held) {
    const next = cell + step;
    if (next < 0 || next >= layout.cells.length) return;
    layout = { cells: moved(layout.cells, cell, next), folders: null };
    screen.show(layout);
    const tile = screen.tiles.get(name)!;
    tile.element.style.zIndex = "10";
    to(tile.scale, 1.14);
    label();
    status.textContent = `${name}, ${spot(next)}.`;
    return;
  }
  for (let next = cell + step; next >= 0 && next < layout.cells.length; next += step) {
    const neighbor = layout.cells[next];
    if (neighbor === null) continue;
    screen.tiles.get(name)!.element.tabIndex = -1;
    const { element } = screen.tiles.get(neighbor)!;
    element.tabIndex = 0;
    element.focus({ preventScroll: true });
    return;
  }
});

// Sizes

new ResizeObserver(() => {
  if (screen.pageCount !== pageCount) {
    pageCount = screen.pageCount;
    start = startLayout(pageCount);
    set(start, null, hint, true);
  } else if (!drag) {
    screen.show(layout, { instant: true, isStart: isSame(start, layout) });
  }
}).observe(stage);

set(start, null, hint, true);
for (const button of buttons) button.disabled = false;
stage.toggleAttribute("data-live", true);
stage.dataset.inviting = "";
inView(screen.tiles.get(crooked)!.element, () => {
  if (stage.dataset.inviting === undefined) return;
  stage.dataset.inviting = "now";
  return () => {
    if (stage.dataset.inviting !== undefined) stage.dataset.inviting = "";
  };
}, { amount: 0.6 });
