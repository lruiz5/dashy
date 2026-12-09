import { timeToMin } from "./dates";
import type { PlanBlock } from "./types";

export interface PlacedBlock {
  block: PlanBlock;
  /** Blocks that overlap share the width: this one is number `col` of `cols`. */
  col: number;
  cols: number;
}

/** Places a day's blocks (earliest first) so that overlapping ones sit side by side. */
export function placeBlocks(blocks: PlanBlock[]): PlacedBlock[] {
  const placed: PlacedBlock[] = [];
  let group: PlacedBlock[] = [];
  let columnEnds: string[] = [];
  const closeGroup = () => {
    for (const p of group) p.cols = columnEnds.length;
    placed.push(...group);
    group = [];
    columnEnds = [];
  };
  for (const block of blocks) {
    if (columnEnds.every((end) => end <= block.start)) closeGroup();
    let col = columnEnds.findIndex((end) => end <= block.start);
    if (col === -1) col = columnEnds.length;
    columnEnds[col] = block.end;
    group.push({ block, col, cols: 1 });
  }
  closeGroup();
  return placed;
}

/** First and last hour to draw: the usual hours, stretched when a block falls outside them. */
export function hoursFor(blocks: PlanBlock[], usual: [from: number, to: number]): [from: number, to: number] {
  return [
    Math.min(usual[0], ...blocks.map((b) => Math.floor(timeToMin(b.start) / 60))),
    Math.max(usual[1], ...blocks.map((b) => Math.ceil(timeToMin(b.end) / 60))),
  ];
}
