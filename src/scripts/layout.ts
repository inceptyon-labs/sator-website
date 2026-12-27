import { columns, families, pages, rows, type DemoApp } from "../data/apps";

export const perPage = columns * rows;
export const apps = new Map(pages.flat().filter((app): app is DemoApp => app !== null).map((app) => [app.name, app]));

export interface Folder {
  name: string;
  apps: string[];
}

/** Where every app on the demo Home Screen is. With `folders`, the apps are in those instead of in `cells`. */
export interface Layout {
  cells: (string | null)[];
  folders: Folder[] | null;
}

export function startLayout(pageCount: number): Layout {
  return { cells: pages.slice(0, pageCount).flat().map((app) => app?.name ?? null), folders: null };
}

const placed = (layout: Layout) => layout.cells.filter((name) => name !== null);

function filled(names: string[], length: number): (string | null)[] {
  return Array.from({ length }, (_, index) => names[index] ?? null);
}

export function byName(layout: Layout): Layout {
  return { cells: filled(placed(layout).sort((a, b) => a.localeCompare(b)), layout.cells.length), folders: null };
}

/** Each page on its own, so both end up as five bands. */
export function byColor(layout: Layout): Layout {
  const cells: (string | null)[] = [];
  for (let first = 0; first < layout.cells.length; first += perPage) {
    const names = layout.cells.slice(first, first + perPage).filter((name) => name !== null);
    const rank = (name: string) => families.indexOf(apps.get(name)!.family);
    cells.push(...filled(names.sort((a, b) => rank(a) - rank(b)), perPage));
  }
  return { cells, folders: null };
}

export function inFolders(layout: Layout): Layout {
  const groups = new Map<string, string[]>();
  for (const name of placed(layout)) {
    const category = apps.get(name)!.category;
    groups.set(category, [...(groups.get(category) ?? []), name]);
  }
  const folders = [...groups].map(([name, apps]) => ({ name, apps })).sort((a, b) => a.name.localeCompare(b.name));
  return { cells: layout.cells, folders };
}

/** Moves the app at `from` to `to`. Apps in the way shift only as far as the nearest gap. */
export function moved(cells: (string | null)[], from: number, to: number): (string | null)[] {
  const next = [...cells];
  const name = next[from];
  next[from] = null;
  if (next[to] !== null) {
    let gap = to;
    for (let distance = 1; distance < next.length; distance++) {
      const sides = from < to ? [to - distance, to + distance] : [to + distance, to - distance];
      const free = sides.find((cell) => cell >= 0 && cell < next.length && next[cell] === null);
      if (free !== undefined) {
        gap = free;
        break;
      }
    }
    const step = gap > to ? -1 : 1;
    for (let cell = gap; cell !== to; cell += step) next[cell] = next[cell + step];
  }
  next[to] = name;
  return next;
}

export function isSame(a: Layout, b: Layout): boolean {
  return !a.folders && !b.folders && a.cells.every((name, cell) => name === b.cells[cell]);
}

export interface Change {
  what: string;
  detail: string;
}

const spot = (cell: number) => `page ${Math.floor(cell / perPage) + 1}, row ${Math.floor((cell % perPage) / columns) + 1}`;

/** What Sator would list for review. */
export function changes(start: Layout, now: Layout): Change[] {
  if (now.folders) {
    const list = now.folders.map((folder) => ({ what: `New folder ${folder.name}`, detail: `${folder.apps.length} apps` }));
    if (start.cells.length > perPage) list.push({ what: "Page 2 removed", detail: "nothing left on it" });
    return list;
  }
  return now.cells.flatMap((name, cell) => {
    if (name === null || start.cells[cell] === name) return [];
    const [from, to] = [spot(start.cells.indexOf(name)), spot(cell)];
    return [{ what: name, detail: from === to ? `moved within ${to}` : `${from} to ${to}` }];
  });
}
