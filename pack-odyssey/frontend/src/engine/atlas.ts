import { TILE } from "../lib/constants";
import { TILE_FALLBACK, isAnimatedTile } from "../content/tiles";

const COLS = 8;

export class TileAtlas {
  img: HTMLImageElement | null = null;
  ready = false;

  async load(url = "/art/tiles.png"): Promise<void> {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => undefined);
    if (img.width > 0) {
      this.img = img;
      this.ready = true;
    }
  }

  draw(
    ctx: CanvasRenderingContext2D,
    tileId: number,
    sx: number,
    sy: number,
    animFrame: number,
  ) {
    let id = tileId;
    if (isAnimatedTile(tileId) && animFrame) {
      // subtle swap for water/falls: cycle mid variants
      if (tileId === 12) id = 13;
      else if (tileId === 13) id = 12;
      else if (tileId === 15) id = 14;
      else if (tileId === 14) id = 15;
      else if (tileId === 27) id = animFrame ? 5 : 27;
    }
    if (this.ready && this.img) {
      const col = id % COLS;
      const row = Math.floor(id / COLS);
      ctx.drawImage(this.img, col * TILE, row * TILE, TILE, TILE, sx, sy, TILE, TILE);
      return;
    }
    ctx.fillStyle = TILE_FALLBACK[tileId] ?? "#152030";
    ctx.fillRect(sx, sy, TILE, TILE);
  }
}

export class SpriteAtlas {
  img: HTMLImageElement | null = null;
  ready = false;
  map: Record<string, number[]> = {};
  cell: number;

  constructor(cell = 32) {
    this.cell = cell;
  }

  async load(url: string, mapping: Record<string, number[]>): Promise<void> {
    this.map = mapping;
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => undefined);
    if (img.width > 0) {
      this.img = img;
      this.ready = true;
    }
  }

  draw(
    ctx: CanvasRenderingContext2D,
    key: string,
    frame: 0 | 1,
    x: number,
    y: number,
    flipX = false,
  ) {
    const frames = this.map[key];
    const idx = frames?.[frame] ?? frames?.[0];
    if (this.ready && this.img && idx !== undefined) {
      const cols = Math.floor(this.img.width / this.cell);
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      ctx.save();
      if (flipX) {
        ctx.translate(x + this.cell, y);
        ctx.scale(-1, 1);
        ctx.drawImage(
          this.img,
          col * this.cell,
          row * this.cell,
          this.cell,
          this.cell,
          0,
          0,
          this.cell,
          this.cell,
        );
      } else {
        ctx.drawImage(
          this.img,
          col * this.cell,
          row * this.cell,
          this.cell,
          this.cell,
          x,
          y,
          this.cell,
          this.cell,
        );
      }
      ctx.restore();
      return;
    }
    // fallback blob
    ctx.fillStyle = "#9b59b6";
    ctx.fillRect(x + 4, y + 4, this.cell - 8, this.cell - 8);
  }
}

export async function loadJson<T>(url: string): Promise<T | null> {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}
