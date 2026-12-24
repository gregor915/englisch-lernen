// Typische deutsche Fehler je Laut: was stattdessen zu hören wäre. Gleich wie alts() in tools/sounds/training/llr.py.
import { bare } from "./model.js";

export const VOWELS = new Set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split(" "));
export const HARD = { B: "P", D: "T", G: "K", Z: "S" };

export function slipsFor(phones, i, first, last) {
  const b = bare(phones[i]), s = phones[i].slice(b.length), prev = i ? bare(phones[i - 1]) : "", next = i + 1 < phones.length ? bare(phones[i + 1]) : "";
  if (last && HARD[b] && VOWELS.has(prev)) return [[HARD[b]]];
  if (b === "S" && first) return VOWELS.has(next) ? [["Z"]] : next === "T" || next === "P" ? [["SH"]] : [];
  if (b === "Z" && first) return [["S"], ["T", "S"]];
  if (b === "NG") return last ? [["NG", "K"], ["NG", "G"]] : [];
  if (b === "R") return !first && VOWELS.has(prev) ? [[], ["AH0"]] : [];
  if (b === "IH") return s === "1" ? [["IY1"]] : [];
  if (b === "IY") return s === "1" ? [["IH1"]] : [];
  if (b === "AH") return s === "1" ? [["AA1"]] : [];
  return { TH: [["S"], ["T"]], DH: [["D"], ["Z"]], W: [["V"]], V: [["F"], ["W"]], AE: [["EH" + s]], JH: [["CH"]], UH: [["UW" + s]], ER: s === "0" ? [["AH0"], ["EH1"]] : [["EH1"], ["AO1"]] }[b] ?? [];
}
