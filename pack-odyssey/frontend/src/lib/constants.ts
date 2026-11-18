/** Pack Odyssey constants — Orbit Spots #18 + Bonsai OS doors. */

export const ORBIT_SPOTS_COLLECTION_ID = 18n;
export const LEDGER_CANISTER = "ivgzt-yyaaa-aaaau-agwma-cai";
export const ASSETS_CANISTER = "n42s3-syaaa-aaaau-agwqa-cai";
export const HOLDER_DIRECTORY = "x7l5j-2iaaa-aaaau-agyka-cai";

export const REGISTRY_DERIVATION_ORIGIN = "https://u2jsa-baaaa-aaaau-aghea-cai.icp0.io";
export const II_PROVIDER = "https://id.ai";

export const CANOPY_URL = "https://7h6n6-eqaaa-aaaau-ag6da-cai.icp0.io/";
export const BAZAAR_ORBIT_URL = "https://iabi6-zqaaa-aaaau-agwpq-cai.icp0.io/collection/18";
export const SPOT_STATION_URL = "https://x35c7-piaaa-aaaau-ag7xq-cai.icp0.io/spot-station/";
export const RADIO_URL = "https://yfpar-eiaaa-aaaau-agzoa-cai.icp0.io/";

export const DEMO_SERIAL = 0;
export const TILE = 16;
export const VIEW_W = 256;
export const VIEW_H = 224;
export const PLAYER_SIZE = 32;

export const LOCAL_SAVE_KEY = "pack_odyssey_demo_save_v1";
export const SETTINGS_KEY = "pack_odyssey_settings_v1";
export const AGE_KEY = "bonsai_os_age_tier0_v1";
export const AGE_POLICY = "2026-10-15";

export const PACK_CANISTER_ID = import.meta.env.VITE_PACK_CANISTER_ID ?? "us7rl-baaaa-aaaau-ahjrq-cai";

export const MAX_TOPUP_ICP = 0.05;
export const E8S = 100_000_000;
export const BAZAAR_TREASURY = "j7j3j-2iaaa-aaaau-agwla-cai";

/** Contiguous Kennel Circuit overworld id */
export const OVERWORLD_ID = "kennel_circuit";

export function orbitSpotImageUrl(serial: number): string {
  const s = Math.max(1, Math.min(10000, Math.floor(serial)));
  return `https://${ASSETS_CANISTER}.raw.icp0.io/c/18/${s}/image`;
}

export function openCanopy(tab: "tokens" | "nfts" = "tokens"): void {
  window.open(`${CANOPY_URL}?tab=${tab}`, "_blank", "noopener,noreferrer");
}
