import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { defaults } from "./normalize.ts";
import type { NormalizeOptions } from "./normalize.ts";
import { formatJson, formatTable, hashAll } from "./hash.ts";
import type { PromptRecord } from "./hash.ts";

const USAGE = `phash <file...> [options]

Options:
  --json           print a JSON manifest instead of a table
  --raw            disable every normalization step
  --case-fold      lowercase the body before hashing
  --keep-blanks    keep runs of blank lines as written
  --length <n>     digest characters to show (default 12)
  --expect <hash>  fail when a digest does not start with this value
  -h, --help       show this text`;

type ParsedValues = {
  json?: boolean;
  raw?: boolean;
  "case-fold"?: boolean;
  "keep-blanks"?: boolean;
  length?: string;
  expect?: string;
  help?: boolean;
};

function buildOptions(values: ParsedValues): NormalizeOptions {
  const raw = values.raw === true;
  return {
    unicode: raw ? false : defaults.unicode,
    collapseBlankLines: raw || values["keep-blanks"] === true ? false : defaults.collapseBlankLines,
    trimTrailing: raw ? false : defaults.trimTrailing,
    caseFold: values["case-fold"] === true,
  };
}

function parseDigestLength(value: string | undefined): number | null {
  if (value === undefined) {
    return 12;
  }
  const length = Number(value);
  if (!Number.isInteger(length) || length < 4 || length > 64) {
    return null;
  }
  return length;
}

export function main(argv: string[]): number {
  let values: ParsedValues;
  let positionals: string[];
  try {
    const parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        json: { type: "boolean" },
        raw: { type: "boolean" },
        "case-fold": { type: "boolean" },
        "keep-blanks": { type: "boolean" },
        length: { type: "string" },
        expect: { type: "string" },
        help: { type: "boolean", short: "h" },
      },
    });
    values = parsed.values as ParsedValues;
    positionals = parsed.positionals;
  } catch (error) {
    console.error((error as Error).message);
    return 2;
  }

  if (values.help === true) {
    console.log(USAGE);
    return 0;
  }
  if (positionals.length === 0) {
    console.error(USAGE);
    return 2;
  }
  const length = parseDigestLength(values.length);
  if (length === null) {
    console.error("--length must be an integer between 4 and 64");
    return 2;
  }

  let records: PromptRecord[];
  try {
    records = hashAll(positionals.map((file) => resolve(file)), buildOptions(values));
  } catch (error) {
    console.error(`cannot read input: ${(error as Error).message}`);
    return 1;
  }

  console.log(values.json === true ? formatJson(records) : formatTable(records, length));

  if (values.expect !== undefined) {
    const expected = values.expect.toLowerCase();
    const misses = records.filter((record) => !record.sha256.startsWith(expected));
    if (misses.length > 0) {
      console.error(`${misses.length} of ${records.length} file(s) do not match ${expected}`);
      return 1;
    }
  }
  return 0;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
