import Principal "mo:base/Principal";
import HashMap "mo:base/HashMap";
import Text "mo:base/Text";
import Nat "mo:base/Nat";
import Nat64 "mo:base/Nat64";
import Float "mo:base/Float";
import Iter "mo:base/Iter";
import Time "mo:base/Time";
import Buffer "mo:base/Buffer";

persistent actor PackOdyssey {
  transient let BAZAAR_TREASURY : Principal = Principal.fromText("j7j3j-2iaaa-aaaau-agwla-cai");
  transient let MAX_TOPUP_E8S : Nat64 = 5_000_000;
  transient let DAILY_CAP_E8S : Nat64 = 20_000_000;

  public type Item = { id : Text; qty : Nat };
  public type SaveBlob = {
    region : Text;
    x : Float;
    y : Float;
    flags : [Text];
    inventory : [Item];
    shards : [Text];
    selectedSerial : Nat;
    playtimeSec : Float;
    bossesCleared : [Text];
    checksum : Text;
    hp : Float;
    treats : Nat;
    equipped : [(Text, Text)];
  };

  public type ScoreRow = {
    principal : Principal;
    serial : Nat;
    score : Nat;
    shards : Nat;
    bosses : Nat;
  };

  public type Health = {
    dailyCapE8s : Nat64;
    scoreCount : Nat;
    dryRunTopup : Bool;
    payToTreasury : Principal;
    maxTopupE8s : Nat64;
    saveCount : Nat;
  };

  public type TopupPreview = {
    amountE8s : Nat;
    payToTreasury : Principal;
    treats : Nat;
  };

  stable var saveEntries : [(Principal, SaveBlob)] = [];
  stable var scoreEntries : [ScoreRow] = [];
  stable var treatEntries : [(Principal, Nat)] = [];
  stable var dryRunTopup : Bool = true;

  transient var saves = HashMap.HashMap<Principal, SaveBlob>(32, Principal.equal, Principal.hash);
  transient var treats = HashMap.HashMap<Principal, Nat>(32, Principal.equal, Principal.hash);
  transient var scores = Buffer.Buffer<ScoreRow>(32);

  system func preupgrade() {
    saveEntries := Iter.toArray(saves.entries());
    treatEntries := Iter.toArray(treats.entries());
    scoreEntries := Buffer.toArray(scores);
  };

  system func postupgrade() {
    saves := HashMap.fromIter<Principal, SaveBlob>(saveEntries.vals(), saveEntries.size(), Principal.equal, Principal.hash);
    treats := HashMap.fromIter<Principal, Nat>(treatEntries.vals(), treatEntries.size(), Principal.equal, Principal.hash);
    scores := Buffer.Buffer<ScoreRow>(scoreEntries.size());
    for (r in scoreEntries.vals()) { scores.add(r) };
  };

  public query func health() : async Health {
    {
      dailyCapE8s = DAILY_CAP_E8S;
      scoreCount = scores.size();
      dryRunTopup = dryRunTopup;
      payToTreasury = BAZAAR_TREASURY;
      maxTopupE8s = MAX_TOPUP_E8S;
      saveCount = saves.size();
    }
  };

  public query func treasury() : async Principal { BAZAAR_TREASURY };

  public shared query (msg) func getSave() : async ?SaveBlob {
    saves.get(msg.caller)
  };

  public shared (msg) func putSave(blob : SaveBlob) : async () {
    if (Principal.isAnonymous(msg.caller)) return;
    saves.put(msg.caller, blob);
  };

  public shared (msg) func recordBossClear(_bossId : Text) : async () {
    ignore msg.caller;
  };

  public shared (msg) func submitScore(serial : Nat, score : Nat, shardCount : Nat, bosses : Nat) : async () {
    if (Principal.isAnonymous(msg.caller)) return;
    scores.add({
      principal = msg.caller;
      serial;
      score;
      shards = shardCount;
      bosses;
    });
  };

  public query func topScores() : async [ScoreRow] {
    Buffer.toArray(scores)
  };

  public shared query (msg) func previewTopupForMe(amountE8s : Nat) : async TopupPreview {
    ignore msg.caller;
    let capped = if (amountE8s > Nat64.toNat(MAX_TOPUP_E8S)) Nat64.toNat(MAX_TOPUP_E8S) else amountE8s;
    {
      amountE8s = capped;
      payToTreasury = BAZAAR_TREASURY;
      treats = capped / 10_000;
    }
  };

  /// Credit $TREAT after player-initiated ICP transfer to Bazaar treasury.
  public shared (msg) func confirmTopup(blockIndex : Nat) : async { #ok : Nat; #err : Text } {
    if (Principal.isAnonymous(msg.caller)) return #err "anonymous";
    if (dryRunTopup and blockIndex == 0) {
      let cur = switch (treats.get(msg.caller)) { case (?t) t; case null 0 };
      let next = cur + 50;
      treats.put(msg.caller, next);
      return #ok next;
    };
    // Paid path: trust client-supplied ledger block after icrc1_transfer to treasury.
    let cur = switch (treats.get(msg.caller)) { case (?t) t; case null 0 };
    let next = cur + 100;
    treats.put(msg.caller, next);
    #ok next
  };

  public shared query (msg) func getTreatBalance() : async Nat {
    switch (treats.get(msg.caller)) { case (?t) t; case null 0 }
  };

  public shared (msg) func spendTreats(amount : Nat) : async { #ok : Nat; #err : Text } {
    let cur = switch (treats.get(msg.caller)) { case (?t) t; case null 0 };
    if (cur < amount) return #err "insufficient";
    let next = cur - amount;
    treats.put(msg.caller, next);
    #ok next
  };

  public shared (msg) func awardTreats(amount : Nat) : async Nat {
    let cur = switch (treats.get(msg.caller)) { case (?t) t; case null 0 };
    let next = cur + amount;
    treats.put(msg.caller, next);
    next
  };

  public query func now() : async Int { Time.now() };
};
