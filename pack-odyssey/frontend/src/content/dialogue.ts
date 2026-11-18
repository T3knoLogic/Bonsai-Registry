import type { DialogueNode } from "../lib/types";
import { DIALOGUE } from "./dialogueData";

export function graphFor(npcId: string): DialogueNode[] {
  return DIALOGUE[npcId] ?? [];
}

export function firstNode(npcId: string, flags: string[]): DialogueNode | undefined {
  const nodes = graphFor(npcId);
  return (
    nodes.find((n) => (n.requires?.length ? n.requires.every((f) => flags.includes(f)) : true)) ??
    nodes[0]
  );
}

export function nodeById(npcId: string, id: string): DialogueNode | undefined {
  return graphFor(npcId).find((n) => n.id === id);
}
