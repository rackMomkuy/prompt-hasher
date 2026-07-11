import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { defaults, normalize } from "./normalize.ts";
import type { NormalizeOptions } from "./normalize.ts";

export type PromptRecord = {
  path: string;
  sha256: string;
  bytes: number;
  lines: number;
  normalizedBytes: number;
};

export type Digest = Omit<PromptRecord, "path">;

export function countLines(body: string): number {
  if (body.length === 0) {
    return 0;
  }
  return body.split("\n").length;
}

export function hashBody(body: string, options: NormalizeOptions = defaults): Digest {
  const normalized = normalize(body, options);
  const sha256 = createHash("sha256").update(normalized, "utf8").digest("hex");
  return {
    sha256,
    bytes: Buffer.byteLength(body, "utf8"),
    lines: countLines(body),
    normalizedBytes: Buffer.byteLength(normalized, "utf8"),
  };
}

export function hashPrompt(path: string, options: NormalizeOptions = defaults): PromptRecord {
  const body = readFileSync(path, "utf8");
  return { path, ...hashBody(body, options) };
}

export function hashAll(paths: string[], options: NormalizeOptions = defaults): PromptRecord[] {
  return paths.map((path) => hashPrompt(path, options));
}

export function formatRecord(record: PromptRecord, length = 12): string {
  const size = `${record.normalizedBytes}b/${record.lines}l`;
  return `${record.sha256.slice(0, length)}  ${size}  ${record.path}`;
}

export function formatTable(records: PromptRecord[], length = 12): string {
  return records.map((record) => formatRecord(record, length)).join("\n");
}

export function formatJson(records: PromptRecord[]): string {
  return JSON.stringify({ count: records.length, records }, null, 2);
}
