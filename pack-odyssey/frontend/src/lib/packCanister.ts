import { Actor, HttpAgent, type Identity } from "@dfinity/agent";
import { IDL } from "@dfinity/candid";
import { PACK_CANISTER_ID } from "./constants";
import type { GameSave, ItemStack } from "./types";

const idlFactory = ({ IDL: I }: { IDL: typeof IDL }) => {
  const Item = I.Record({ id: I.Text, qty: I.Nat });
  const Save = I.Record({
    region: I.Text,
    x: I.Float64,
    y: I.Float64,
    flags: I.Vec(I.Text),
    inventory: I.Vec(Item),
    shards: I.Vec(I.Text),
    selectedSerial: I.Nat,
    playtimeSec: I.Float64,
    bossesCleared: I.Vec(I.Text),
    checksum: I.Text,
    hp: I.Float64,
    treats: I.Nat,
    equipped: I.Vec(I.Tuple(I.Text, I.Text)),
  });
  return I.Service({
    getSave: I.Func([], [I.Opt(Save)], ["query"]),
    putSave: I.Func([Save], [], []),
    recordBossClear: I.Func([I.Text], [], []),
    submitScore: I.Func([I.Nat, I.Nat, I.Nat, I.Nat], [], []),
    topScores: I.Func(
      [],
      [
        I.Vec(
          I.Record({
            principal: I.Principal,
            serial: I.Nat,
            score: I.Nat,
            shards: I.Nat,
            bosses: I.Nat,
          }),
        ),
      ],
      ["query"],
    ),
    previewTopupForMe: I.Func(
      [I.Nat],
      [I.Record({ amountE8s: I.Nat, payToTreasury: I.Principal, treats: I.Nat })],
      ["query"],
    ),
    confirmTopup: I.Func([I.Nat], [I.Variant({ ok: I.Nat, err: I.Text })], []),
    health: I.Func(
      [],
      [
        I.Record({
          dailyCapE8s: I.Nat64,
          scoreCount: I.Nat,
          dryRunTopup: I.Bool,
          payToTreasury: I.Principal,
          maxTopupE8s: I.Nat64,
          saveCount: I.Nat,
        }),
      ],
      ["query"],
    ),
  });
};

type PackActor = {
  getSave: () => Promise<unknown[]>;
  putSave: (s: unknown) => Promise<void>;
  recordBossClear: (id: string) => Promise<void>;
  submitScore: (a: bigint, b: bigint, c: bigint, d: bigint) => Promise<void>;
  topScores: () => Promise<
    { principal: { toText: () => string }; serial: bigint; score: bigint; shards: bigint; bosses: bigint }[]
  >;
  previewTopupForMe: (n: bigint) => Promise<{ amountE8s: bigint; payToTreasury: { toText: () => string }; treats: bigint }>;
  confirmTopup: (n: bigint) => Promise<{ ok?: bigint; err?: string }>;
  health: () => Promise<{ payToTreasury: { toText: () => string } }>;
};

function ready() {
  return PACK_CANISTER_ID.length > 5;
}

async function actor(identity: Identity): Promise<PackActor | null> {
  if (!ready()) return null;
  const agent = await HttpAgent.create({ host: "https://icp-api.io", identity });
  return Actor.createActor(idlFactory as never, { agent, canisterId: PACK_CANISTER_ID }) as PackActor;
}

const toNat = (n: number) => BigInt(Math.max(0, Math.floor(n)));

export function blobToSave(b: {
  region: string;
  x: number;
  y: number;
  flags: string[];
  inventory: { id: string; qty: bigint }[];
  shards: string[];
  selectedSerial: bigint;
  playtimeSec: number;
  bossesCleared: string[];
  checksum: string;
  hp: number;
  treats: bigint;
  equipped: [string, string][];
}): GameSave {
  return {
    region: b.region,
    x: b.x,
    y: b.y,
    flags: b.flags,
    inventory: b.inventory.map((i) => ({ id: i.id, qty: Number(i.qty) })),
    shards: b.shards,
    selectedSerial: Number(b.selectedSerial),
    playtimeSec: b.playtimeSec,
    bossesCleared: b.bossesCleared,
    checksum: b.checksum,
    hp: b.hp,
    treats: Number(b.treats),
    equipped: Object.fromEntries(b.equipped),
  };
}

export function saveToBlob(save: GameSave) {
  return {
    region: save.region,
    x: save.x,
    y: save.y,
    flags: save.flags,
    inventory: save.inventory.map((i: ItemStack) => ({ id: i.id, qty: toNat(i.qty) })),
    shards: save.shards,
    selectedSerial: toNat(save.selectedSerial),
    playtimeSec: save.playtimeSec,
    bossesCleared: save.bossesCleared,
    checksum: save.checksum,
    hp: save.hp,
    treats: toNat(save.treats),
    equipped: Object.entries(save.equipped),
  };
}

export async function remoteGetSave(identity: Identity): Promise<GameSave | null> {
  const a = await actor(identity);
  if (!a) return null;
  const opt = (await a.getSave()) as unknown[];
  if (!opt.length) return null;
  return blobToSave(opt[0] as never);
}

export async function remotePutSave(identity: Identity, save: GameSave) {
  const a = await actor(identity);
  if (!a) return;
  await a.putSave(saveToBlob(save));
}

export async function remoteBossClear(identity: Identity, bossId: string) {
  const a = await actor(identity);
  if (!a) return;
  await a.recordBossClear(bossId);
}

export async function remoteTopScores(identity: Identity) {
  const a = await actor(identity);
  if (!a) return [];
  const rows = await a.topScores();
  return rows.map((r) => ({
    principal: r.principal.toText(),
    serial: Number(r.serial),
    score: Number(r.score),
    shards: Number(r.shards),
    bosses: Number(r.bosses),
  }));
}

export async function remotePreviewTopup(identity: Identity, e8s: bigint) {
  const a = await actor(identity);
  if (!a) return null;
  return a.previewTopupForMe(e8s);
}

export async function remoteConfirmTopup(identity: Identity, block: bigint) {
  const a = await actor(identity);
  if (!a) return { err: "no canister" };
  return a.confirmTopup(block);
}
