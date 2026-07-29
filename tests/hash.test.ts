import test from "node:test";
import assert from "node:assert/strict";
import { defaults, describeOptions, normalize } from "../src/normalize.ts";
import { countLines, formatRecord, formatTable, hashBody } from "../src/hash.ts";

const EMPTY_SHA256 = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

test("crlf and lone cr collapse to lf", () => {
  assert.equal(normalize("a\r\nb\rc"), "a\nb\nc");
});

test("byte order mark is dropped", () => {
  assert.equal(normalize("\uFEFFhello"), "hello");
});

test("trailing spaces are trimmed per line", () => {
  assert.equal(normalize("one   \ntwo\t\n"), "one\ntwo");
});

test("blank line runs collapse to one separator", () => {
  assert.equal(normalize("a\n\n\n\nb"), "a\n\nb");
});

test("case folding is opt-in", () => {
  assert.equal(normalize("Mixed Case"), "Mixed Case");
  assert.equal(normalize("Mixed Case", { ...defaults, caseFold: true }), "mixed case");
});

test("raw mode keeps the body as written", () => {
  const raw = { unicode: false, collapseBlankLines: false, trimTrailing: false, caseFold: false };
  assert.equal(normalize("a  \n\n\nb", raw), "a  \n\n\nb");
});

test("decomposed and composed accents hash the same", () => {
  assert.equal(hashBody("caf\u00e9").sha256, hashBody("cafe\u0301").sha256);
});

test("empty body matches the sha256 of the empty string", () => {
  assert.equal(hashBody("").sha256, EMPTY_SHA256);
});

test("windows and unix line endings agree", () => {
  const unix = "first\nsecond\n";
  const windows = "first\r\nsecond\r\n";
  assert.equal(hashBody(unix).sha256, hashBody(windows).sha256);
  assert.notEqual(hashBody(unix).bytes, hashBody(windows).bytes);
});

test("countLines reports zero for empty bodies", () => {
  assert.equal(countLines(""), 0);
  assert.equal(countLines("a\nb"), 2);
});

test("records format as digest, size, path", () => {
  const record = { path: "prompts/a.md", sha256: "a".repeat(64), bytes: 10, lines: 2, normalizedBytes: 8 };
  assert.equal(formatRecord(record, 8), "aaaaaaaa  8b/2l  prompts/a.md");
  assert.equal(formatTable([record], 4), "aaaa  8b/2l  prompts/a.md");
});

test("describeOptions lists enabled steps", () => {
  const text = describeOptions({ ...defaults, caseFold: true });
  assert.match(text, /on: unicode, collapseBlankLines, trimTrailing, caseFold/);
});
