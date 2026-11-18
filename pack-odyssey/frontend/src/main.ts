import { Game, freshDemoSave } from "./engine/game";
import { Input } from "./engine/input";
import { Chiptune } from "./engine/audio";
import { ageAccepted, renderAgeGate } from "./lib/ageGate";
import { loginIi, logoutIi, principalText, restoreIdentity } from "./lib/auth";
import { loadLocalSave, writeLocalSave } from "./lib/save";
import { loadSettings } from "./lib/settings";
import { firstNode, nodeById } from "./content/dialogue";
import { SHOP_CATALOG } from "./content/shop";
import {
  renderDialog,
  renderGameOver,
  renderInventory,
  renderMap,
  renderPause,
  renderShop,
  renderTitle,
} from "./ui/menus";
import type { GameSave } from "./lib/types";
import type { Identity } from "@dfinity/agent";
import { remoteBossClear, remoteGetSave, remotePutSave } from "./lib/packCanister";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const menuEl = document.getElementById("menu") as HTMLElement;
const dialogEl = document.getElementById("dialog") as HTMLElement;
const ageRoot = document.getElementById("age-root") as HTMLElement;
const shell = document.getElementById("shell") as HTMLElement;
const dpad = document.getElementById("dpad") as HTMLElement;

const settings = loadSettings();
const input = new Input(settings);
input.bindDpad(dpad);
const audio = new Chiptune();
audio.muted = settings.muted;

let game: Game | null = null;
let identity: Identity | null = null;
let holderMode = false;
let paused = false;

function showTitle() {
  dialogEl.hidden = true;
  menuEl.hidden = false;
  const local = loadLocalSave();
  renderTitle(menuEl, {
    demo: () => startDemo(freshDemoSave()),
    login: () => void doLogin(),
    continue: local ? () => startDemo(local) : undefined,
  });
}

async function doLogin() {
  try {
    identity = await loginIi();
    holderMode = true;
    const remote = await remoteGetSave(identity);
    startDemo(remote ?? freshDemoSave());
  } catch (e) {
    console.error(e);
    menuEl.innerHTML += `<p class="muted">II login failed: ${String(e)}</p>`;
  }
}

function startDemo(save: GameSave) {
  shell.classList.remove("skeleton");
  menuEl.hidden = true;
  dialogEl.hidden = true;
  game?.stop();
  game = Game.demo(canvas, input, audio, save, {
    onDialog: (npcId) => openDialog(npcId),
    onBossClear: (labId) => {
      if (holderMode && identity) void remoteBossClear(identity, labId);
      persist();
    },
    onPickup: () => persist(),
    onWarpHome: () => persist(),
    onGameOver: () => {
      game?.stop();
      menuEl.hidden = false;
      renderGameOver(
        menuEl,
        () => startDemo(freshDemoSave()),
        () => {
          game = null;
          showTitle();
        },
      );
    },
    onRegion: () => persist(),
  });
  game.start();
  paused = false;
}

function persist() {
  if (!game) return;
  writeLocalSave(game.save);
  if (holderMode && identity) void remotePutSave(identity, game.save);
}

function openDialog(npcId: string) {
  if (!game) return;
  paused = true;
  game.stop();
  const flags = game.save.flags;
  let node = firstNode(npcId, flags);
  if (!node) return;
  if (!flags.includes(`met_${npcId}`)) game.save.flags.push(`met_${npcId}`);

  const show = () => {
    if (!node || node.id === "end") {
      dialogEl.hidden = true;
      paused = false;
      game?.start();
      persist();
      return;
    }
    const choices =
      node.choices?.map((c) => ({ label: c.label, id: c.next })) ??
      (node.next ? [{ label: "…", id: node.next }] : []);
    renderDialog(dialogEl, node.speaker, node.text, choices, (id) => {
      if (id === "end") {
        node = { id: "end", speaker: "", text: "" };
        show();
        return;
      }
      node = nodeById(npcId, id) ?? { id: "end", speaker: "", text: "" };
      show();
    });
  };
  show();
}

function pauseHandlers(): Record<string, () => void> {
  return {
    resume: () => {
      menuEl.hidden = true;
      paused = false;
      game?.start();
    },
    map: () => {
      if (!game) return;
      renderMap(menuEl, game.save, () => renderPause(menuEl, game!.save, pauseHandlers()));
    },
    inv: () => {
      if (!game) return;
      renderInventory(menuEl, game.save, () => renderPause(menuEl, game!.save, pauseHandlers()));
    },
    shop: () => {
      if (!game) return;
      const openShop = () =>
        renderShop(
          menuEl,
          game!.save,
          (id) => {
            const item = SHOP_CATALOG.find((s) => s.id === id);
            if (!item || !game) return;
            if (game.save.treats < item.cost) return;
            game.save.treats -= item.cost;
            const inv = game.save.inventory.find((i) => i.id === id);
            if (inv) inv.qty += 1;
            else game.save.inventory.push({ id, qty: 1 });
            persist();
            openShop();
          },
          () => renderPause(menuEl, game!.save, pauseHandlers()),
        );
      openShop();
    },
    heal: () => {
      game?.healFromTreat();
      persist();
    },
    quit: () => {
      persist();
      game = null;
      showTitle();
    },
  };
}

function togglePause() {
  if (!game || dialogEl.hidden === false) return;
  if (!paused) {
    paused = true;
    game.stop();
    renderPause(menuEl, game.save, pauseHandlers());
  } else {
    menuEl.hidden = true;
    paused = false;
    game.start();
  }
}

window.addEventListener("keydown", (e) => {
  if (e.code === settings.keys.menu) {
    e.preventDefault();
    togglePause();
  }
});

async function boot() {
  identity = await restoreIdentity();
  if (identity && principalText(identity)) holderMode = true;
  const go = () => showTitle();
  if (!ageAccepted()) renderAgeGate(ageRoot, go);
  else go();
}

void boot();
(window as unknown as { packLogout: () => void }).packLogout = () => void logoutIi();
