import { LABYRINTHS } from "../content/labyrinths";
import { SHOP_CATALOG } from "../content/shop";
import { BAZAAR_ORBIT_URL, OVERWORLD_ID } from "../lib/constants";
import type { GameSave } from "../lib/types";

export function renderTitle(
  el: HTMLElement,
  handlers: {
    demo: () => void;
    login: () => void;
    continue?: () => void;
  },
) {
  el.innerHTML = `
    <h2>Pack Odyssey</h2>
    <p class="muted">Kennel Circuit awaits — mountains, rivers, waterfalls, twelve labyrinth mouths.</p>
    <button type="button" data-act="demo">Play demo Spot</button>
    <button type="button" data-act="login">Login with Internet Identity</button>
    ${handlers.continue ? `<button type="button" data-act="continue">Continue</button>` : ""}
    <p class="muted">Mint Orbit Spots #18 for holder saves + $TREAT ICP (→ Bazaar treasury).</p>
  `;
  el.querySelector("[data-act=demo]")?.addEventListener("click", handlers.demo);
  el.querySelector("[data-act=login]")?.addEventListener("click", handlers.login);
  el.querySelector("[data-act=continue]")?.addEventListener("click", () => handlers.continue?.());
}

export function renderPause(
  el: HTMLElement,
  save: GameSave,
  handlers: Record<string, () => void>,
) {
  el.hidden = false;
  el.innerHTML = `
    <h2>Paused</h2>
    <p class="muted">${save.region === OVERWORLD_ID ? "Kennel Circuit" : save.region} · shards ${save.shards.length}/12</p>
    <button type="button" data-act="resume">Resume</button>
    <button type="button" data-act="map">Map</button>
    <button type="button" data-act="inv">Inventory</button>
    <button type="button" data-act="shop">Shop</button>
    <button type="button" data-act="heal">Use treat pack</button>
    <button type="button" data-act="quit">Title</button>
  `;
  wire(el, handlers);
}

export function renderInventory(el: HTMLElement, save: GameSave, back: () => void) {
  const items = save.inventory.map((i) => `<li>${i.id} ×${i.qty}</li>`).join("") || "<li>(empty)</li>";
  el.innerHTML = `
    <h2>Inventory</h2>
    <ul>${items}</ul>
    <p class="muted">$TREAT ${save.treats}</p>
    <button type="button" data-act="back">Back</button>
  `;
  el.querySelector("[data-act=back]")?.addEventListener("click", back);
}

export function renderMap(el: HTMLElement, save: GameSave, back: () => void) {
  const rows = LABYRINTHS.map((l) => {
    const got = save.shards.includes(l.shardId) || save.bossesCleared.includes(l.id);
    const tag = l.optional ? "optional" : l.id === "signal_core" ? "final" : "core";
    return `<li>${got ? "✓" : "·"} ${l.name} <span class="muted">(${tag})</span> — ${l.villain}</li>`;
  }).join("");
  el.innerHTML = `
    <h2>Kennel Circuit</h2>
    <p class="muted">One continuous overworld. Cave mouths lead to labyrinths.</p>
    <ul>${rows}</ul>
    <button type="button" data-act="back">Back</button>
  `;
  el.querySelector("[data-act=back]")?.addEventListener("click", back);
}

export function renderShop(el: HTMLElement, save: GameSave, buy: (id: string) => void, back: () => void) {
  const items = SHOP_CATALOG.map(
    (s) =>
      `<li><button type="button" data-buy="${s.id}">${s.name} — ${s.cost} $T</button> <span class="muted">${s.desc}</span></li>`,
  ).join("");
  el.innerHTML = `
    <h2>Trail Shop</h2>
    <p class="muted">Balance ${save.treats} $TREAT</p>
    <ul>${items}</ul>
    <button type="button" data-act="back">Back</button>
  `;
  el.querySelectorAll("[data-buy]").forEach((b) => {
    b.addEventListener("click", () => buy((b as HTMLElement).dataset.buy!));
  });
  el.querySelector("[data-act=back]")?.addEventListener("click", back);
}

export function renderDialog(
  el: HTMLElement,
  speaker: string,
  text: string,
  choices: { label: string; id: string }[],
  onPick: (id: string) => void,
) {
  el.hidden = false;
  el.innerHTML = `
    <h3>${speaker}</h3>
    <p>${text.replace(/\n/g, "<br/>")}</p>
    <div>${choices.map((c) => `<button type="button" data-c="${c.id}">${c.label}</button>`).join("")}
    ${choices.length ? "" : `<button type="button" data-c="end">…</button>`}</div>
  `;
  el.querySelectorAll("[data-c]").forEach((b) => {
    b.addEventListener("click", () => onPick((b as HTMLElement).dataset.c!));
  });
}

export function renderGameOver(el: HTMLElement, again: () => void, quit: () => void) {
  el.hidden = false;
  el.innerHTML = `
    <h2>Signal lost</h2>
    <p class="muted">Your Spot hit 0 HP. Treats refill a run — or mint and try as a holder.</p>
    <button type="button" data-act="again">Retry demo</button>
    <button type="button" data-act="quit">Title</button>
    <button type="button" data-act="mint">Mint Orbit Spots</button>
  `;
  el.querySelector("[data-act=again]")?.addEventListener("click", again);
  el.querySelector("[data-act=quit]")?.addEventListener("click", quit);
  el.querySelector("[data-act=mint]")?.addEventListener("click", () => window.open(BAZAAR_ORBIT_URL, "_blank", "noopener"));
}

function wire(el: HTMLElement, handlers: Record<string, () => void>) {
  el.querySelectorAll("[data-act]").forEach((b) => {
    const act = (b as HTMLElement).dataset.act!;
    if (handlers[act]) b.addEventListener("click", handlers[act]!);
  });
}
