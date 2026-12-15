import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { main } from "../src/cli.ts";
import { hashBody } from "../src/hash.ts";

function writePrompt(body: string): string {
  const dir = mkdtempSync(join(tmpdir(), "phash-"));
  const file = join(dir, "prompt.md");
  writeFileSync(file, body);
  return file;
}

test("expect accepts the digest of the normalized body", () => {
  const file = writePrompt("Summarize the record.\r\n");
  const digest = hashBody("Summarize the record.\n").sha256;
  assert.equal(main([file, "--expect", digest]), 0);
});

test("expect reports a mismatch with exit code one", () => {
  const file = writePrompt("Summarize the record.\n");
  assert.equal(main([file, "--expect", "0000"]), 1);
});

test("missing input exits with code one", () => {
  assert.equal(main(["/nonexistent/prompt.md"]), 1);
});
