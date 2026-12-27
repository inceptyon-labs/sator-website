import { animate, motionValue, styleEffect, type MotionValue } from "motion";
import { columns, crooked, rows } from "../data/apps";
import { perPage, type Layout } from "./layout";

export interface Tile {
  name: string;
  element: HTMLElement;
  /** The cell it's laid out in by CSS. Its transform is relative to that. */
  home: number;
  x: MotionValue<number>;
  y: MotionValue<number>;
  scale: MotionValue<number>;
  rotate: MotionValue<number>;
}

const still = matchMedia("(prefers-reduced-motion: reduce)");
const spring = { type: "spring", visualDuration: 0.45, bounce: 0.18 } as const;
export const tilt = 11;

export function to(value: MotionValue<number>, target: number, delay = 0) {
  if (still.matches) return value.jump(target);
  // One already on its way turns around at once.
  animate(value, target, { ...spring, delay: value.isAnimating() ? 0 : delay });
}

/** Draws a layout by moving the tiles of a rendered Home Screen. */
export class Screen {
  readonly tiles = new Map<string, Tile>();
  readonly pages: HTMLElement[];
  open: string | null = null;
  layout: Layout | null = null;
  private readonly folders: HTMLElement[];
  private readonly panel: HTMLElement | null;

  constructor(readonly stage: HTMLElement) {
    this.pages = [...stage.querySelectorAll<HTMLElement>("[data-page]")];
    this.folders = [...stage.querySelectorAll<HTMLElement>("[data-folder]")];
    this.panel = stage.querySelector("[data-panel]");
    for (const element of stage.querySelectorAll<HTMLElement>("[data-app]")) {
      const tile = {
        name: element.dataset.app!,
        element,
        home: Number(element.dataset.cell),
        x: motionValue(0),
        y: motionValue(0),
        scale: motionValue(1),
        rotate: motionValue(element.dataset.app === crooked ? tilt : 0),
      };
      styleEffect(element, { x: tile.x, y: tile.y, scale: tile.scale, rotate: tile.rotate });
      this.tiles.set(tile.name, tile);
    }
  }

  get pageCount(): number {
    return this.pages.filter((page) => page.offsetParent !== null).length;
  }

  /** The middle of a cell's icon, from the stage's top left. */
  private center(cell: number) {
    const page = this.pages[Math.floor(cell / perPage)];
    const [width, height] = [page.clientWidth / columns, page.clientHeight / rows];
    const spot = cell % perPage;
    return {
      x: page.offsetLeft + page.clientLeft + ((spot % columns) + 0.5) * width,
      y: page.offsetTop + page.clientTop + Math.floor(spot / columns) * height + this.iconMiddle(),
      width,
      height,
    };
  }

  private iconMiddle(): number {
    const icon = this.icon();
    return icon.offsetTop + icon.offsetHeight / 2;
  }

  private icon(): HTMLElement {
    return this.stage.querySelector<HTMLElement>("[data-app] [data-icon]")!;
  }

  /** The cell nearest a tile's icon as it's drawn now. */
  cellUnder(tile: Tile): number {
    const home = this.center(tile.home);
    const [x, y] = [home.x + tile.x.get(), home.y + tile.y.get()];
    let page = this.pages[0];
    let index = 0;
    this.pages.slice(0, this.pageCount).forEach((candidate, at) => {
      if (x > candidate.offsetLeft) [page, index] = [candidate, at];
    });
    const clamp = (value: number, count: number) => Math.min(count - 1, Math.max(0, Math.floor(value)));
    const column = clamp((x - page.offsetLeft) / (page.clientWidth / columns), columns);
    const row = clamp((y - page.offsetTop) / (page.clientHeight / rows), rows);
    return index * perPage + row * columns + column;
  }

  show(layout: Layout, options: { instant?: boolean; except?: string; isStart?: boolean } = {}) {
    this.layout = layout;
    if (!layout.folders) this.open = null;
    const set = options.instant ? (value: MotionValue<number>, target: number) => value.jump(target) : to;
    this.stage.toggleAttribute("data-in-folders", layout.folders !== null);

    layout.cells.forEach((name, cell) => {
      if (name === null || name === options.except || layout.folders) return;
      const tile = this.tiles.get(name)!;
      const [target, home] = [this.center(cell), this.center(tile.home)];
      const isCrooked = options.isStart === true && name === crooked;
      const delay = (cell % perPage) * 0.008;
      set(tile.x, target.x - home.x + (isCrooked ? target.width * 0.07 : 0), delay);
      set(tile.y, target.y - home.y - (isCrooked ? target.height * 0.06 : 0), delay);
      set(tile.scale, 1, delay);
      set(tile.rotate, isCrooked ? tilt : 0, delay);
      tile.element.style.zIndex = isCrooked ? "2" : "1";
      tile.element.toggleAttribute("data-open", false);
    });

    const size = this.icon().offsetWidth;
    layout.folders?.forEach((folder, cell) => {
      const middle = this.center(cell);
      folder.apps.forEach((name, index) => {
        const tile = this.tiles.get(name)!;
        const home = this.center(tile.home);
        const isOpen = this.open === folder.name;
        const spot = isOpen ? this.openSpot(index, folder.apps.length) : {
          x: middle.x + ((index % 3) - 1) * size * 0.27,
          y: middle.y + (Math.floor(index / 3) - 1) * size * 0.27,
        };
        const delay = index * 0.012 + (isOpen ? 0 : cell * 0.015);
        set(tile.x, spot.x - home.x, delay);
        set(tile.y, spot.y - home.y, delay);
        set(tile.scale, isOpen ? 1 : 0.22, delay);
        set(tile.rotate, 0, delay);
        tile.element.style.zIndex = isOpen ? "5" : "1";
        tile.element.toggleAttribute("data-open", isOpen);
      });
    });
    if (this.panel) {
      this.panel.toggleAttribute("data-shown", this.open !== null);
      this.panel.querySelector("[data-panel-name]")!.textContent = this.open ?? "";
    }
    this.folders.forEach((element, index) => {
      const folder = layout.folders?.[index];
      element.toggleAttribute("data-shown", folder !== undefined);
      if (element instanceof HTMLButtonElement) element.disabled = folder === undefined || this.open !== null;
      if (!folder) return;
      element.setAttribute("aria-label", `Open the folder ${folder.name}, ${folder.apps.length} apps`);
      const label = element.querySelector("[data-label]");
      if (label) label.textContent = folder.name;
    });
  }

  /** Three across, in the middle of the first page. */
  private openSpot(index: number, count: number) {
    const page = this.pages[0];
    const [width, height] = [page.clientWidth / columns, page.clientHeight / rows];
    const lines = Math.ceil(count / 3);
    return {
      x: page.offsetLeft + page.clientWidth / 2 + ((index % 3) - 1) * width * 1.12,
      y: page.offsetTop + page.clientHeight / 2 + (Math.floor(index / 3) - (lines - 1) / 2) * height,
    };
  }
}
