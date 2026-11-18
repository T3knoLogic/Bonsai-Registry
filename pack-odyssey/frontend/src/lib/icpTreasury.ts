/**
 * Pack Odyssey micro-ICP → Bonsai Bazaar treasury (j7j3j-…).
 */
import { Actor, HttpAgent, type Identity } from "@dfinity/agent";
import { IDL } from "@dfinity/candid";
import { Principal } from "@dfinity/principal";

export const BAZAAR_TREASURY = "j7j3j-2iaaa-aaaau-agwla-cai";
const ICP_LEDGER = "ryjl3-tyaaa-aaaaa-aaaba-cai";
const FEE = 10_000n;
const MAX_TOPUP_E8S = 5_000_000n;

const ledgerIdl = ({ IDL: I }: { IDL: typeof IDL }) =>
  I.Service({
    icrc1_fee: I.Func([], [I.Nat], ["query"]),
    icrc1_transfer: I.Func(
      [
        I.Record({
          to: I.Record({ owner: I.Principal, subaccount: I.Opt(I.Vec(I.Nat8)) }),
          fee: I.Opt(I.Nat),
          memo: I.Opt(I.Vec(I.Nat8)),
          from_subaccount: I.Opt(I.Vec(I.Nat8)),
          created_at_time: I.Opt(I.Nat64),
          amount: I.Nat,
        }),
      ],
      [
        I.Variant({
          Ok: I.Nat,
          Err: I.Variant({
            BadFee: I.Record({ expected_fee: I.Nat }),
            InsufficientFunds: I.Record({ balance: I.Nat }),
            TooOld: I.Null,
            CreatedInFuture: I.Record({ ledger_time: I.Nat64 }),
            Duplicate: I.Record({ duplicate_of: I.Nat }),
            TemporarilyUnavailable: I.Null,
            GenericError: I.Record({ error_code: I.Nat, message: I.Text }),
            BadBurn: I.Record({ min_burn_amount: I.Nat }),
          }),
        }),
      ],
      [],
    ),
  });

type Ledger = {
  icrc1_transfer: (args: {
    to: { owner: Principal; subaccount: [] };
    fee: [bigint];
    memo: [];
    from_subaccount: [];
    created_at_time: [];
    amount: bigint;
  }) => Promise<{ Ok?: bigint; Err?: unknown }>;
};

export async function transferIcpToBazaarTreasury(identity: Identity, amountE8s: bigint): Promise<bigint> {
  if (amountE8s > MAX_TOPUP_E8S) throw new Error("exceeds Pack Odyssey top-up cap (0.05 ICP)");
  const agent = await HttpAgent.create({ host: "https://icp-api.io", identity });
  const ledger = Actor.createActor(ledgerIdl as never, { agent, canisterId: ICP_LEDGER }) as Ledger;
  const result = await ledger.icrc1_transfer({
    to: { owner: Principal.fromText(BAZAAR_TREASURY), subaccount: [] },
    fee: [FEE],
    memo: [],
    from_subaccount: [],
    created_at_time: [],
    amount: amountE8s,
  });
  if (result.Ok === undefined) throw new Error(`transfer failed: ${JSON.stringify(result.Err)}`);
  return result.Ok;
}
