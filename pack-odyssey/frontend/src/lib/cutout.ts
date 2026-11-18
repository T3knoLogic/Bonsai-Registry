import { PLAYER_SIZE } from "./constants";
import type { TraitPair } from "./types";
import { demoTraits } from "./loadout";

export type SpriteSheet = {
  canvas: HTMLCanvasElement;
  draw: (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    facing: "n" | "s" | "e" | "w",
    anim: string,
    frame: 0 | 1,
  ) => void;
};

function traitVal(traits: TraitPair[], key: string): string {
  return traits.find(([k]) => k.toLowerCase() === key.toLowerCase())?.[1] ?? "None";
}

export function composeCutout(traits: TraitPair[] = demoTraits()): SpriteSheet {
  const canvas = document.createElement("canvas");
  canvas.width = PLAYER_SIZE;
  canvas.height = PLAYER_SIZE;
  const ctx = canvas.getContext("2d")!;
  const body = traitVal(traits, "Body");
  const outfit = traitVal(traits, "Outfit");
  const eyewear = traitVal(traits, "Eyewear");
  const prop = traitVal(traits, "Prop");
  const cape = /cape/i.test(outfit);
  const gold = /gold/i.test(body) || /gold/i.test(outfit);
  const fur = gold ? "#f0d878" : "#f5f5f5";
  const spots = gold ? "#b8860b" : "#1a1a1a";

  const paint = (bob: number) => {
    ctx.clearRect(0, 0, PLAYER_SIZE, PLAYER_SIZE);
    ctx.fillStyle = fur;
    ctx.fillRect(8, 10 + bob, 16, 14);
    ctx.fillRect(9, 2 + bob, 14, 12);
    ctx.fillStyle = "#3a3a3a";
    ctx.fillRect(9, 2 + bob, 4, 4);
    ctx.fillRect(19, 2 + bob, 4, 4);
    ctx.fillStyle = spots;
    ctx.fillRect(11, 12 + bob, 3, 3);
    ctx.fillRect(18, 15 + bob, 2, 2);
    ctx.fillRect(14, 5 + bob, 2, 2);
    ctx.fillStyle = "#111";
    ctx.fillRect(12, 6 + bob, 2, 2);
    ctx.fillRect(18, 6 + bob, 2, 2);
    if (cape) {
      ctx.fillStyle = "#c62828";
      ctx.fillRect(6, 12 + bob, 4, 10);
      ctx.fillRect(22, 12 + bob, 4, 10);
    }
    ctx.fillStyle = /bandana|red/i.test(traitVal(traits, "Neck")) ? "#c62828" : "#222";
    ctx.fillRect(10, 13 + bob, 12, 2);
    if (eyewear !== "None") {
      ctx.fillStyle = /cyber|cyan/i.test(eyewear) ? "#5ce1ff" : "#333";
      ctx.fillRect(11, 6 + bob, 10, 2);
    }
    if (/laser|bone/i.test(prop)) {
      ctx.fillStyle = "#5ce1ff";
      ctx.fillRect(24, 14 + bob, 6, 2);
    }
  };

  paint(0);

  return {
    canvas,
    draw(dst, x, y, facing, anim, frame) {
      const bob = anim === "walk" || anim === "idle" ? (frame === 0 ? 0 : 1) : anim === "hurt" ? 2 : 0;
      paint(bob);
      dst.save();
      if (facing === "w") {
        dst.translate(x + PLAYER_SIZE, y);
        dst.scale(-1, 1);
        dst.drawImage(canvas, 0, 0);
      } else if (facing === "n") {
        dst.globalAlpha = 0.95;
        dst.drawImage(canvas, x, y - (frame ? 1 : 0));
      } else {
        dst.drawImage(canvas, x, y + (anim === "laser" ? -1 : 0));
      }
      dst.restore();
    },
  };
}

export function drawNpcSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  frame: number,
) {
  ctx.fillStyle = color;
  ctx.fillRect(x + 6, y + 4 + (frame ? 1 : 0), 20, 24);
  ctx.fillStyle = "#111";
  ctx.fillRect(x + 10, y + 10, 3, 3);
  ctx.fillRect(x + 18, y + 10, 3, 3);
}
