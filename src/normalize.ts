export type NormalizeOptions = {
  unicode: boolean;
  collapseBlankLines: boolean;
  trimTrailing: boolean;
  caseFold: boolean;
};

export const defaults: NormalizeOptions = {
  unicode: true,
  collapseBlankLines: true,
  trimTrailing: true,
  caseFold: false,
};

export function normalize(input: string, options: NormalizeOptions = defaults): string {
  let text = input.startsWith("\uFEFF") ? input.slice(1) : input;
  text = text.replace(/\r\n?/g, "\n");
  if (options.unicode) {
    text = text.normalize("NFC");
  }
  if (options.trimTrailing) {
    text = text
      .split("\n")
      .map((line) => line.replace(/[ \t]+$/, ""))
      .join("\n");
  }
  if (options.collapseBlankLines) {
    text = text.replace(/\n{3,}/g, "\n\n");
  }
  text = text.trim();
  if (options.caseFold) {
    text = text.toLowerCase();
  }
  return text;
}

export function describeOptions(options: NormalizeOptions): string {
  const on: string[] = [];
  const off: string[] = [];
  for (const key of Object.keys(options) as (keyof NormalizeOptions)[]) {
    (options[key] ? on : off).push(key);
  }
  return `on: ${on.join(", ") || "none"}; off: ${off.join(", ") || "none"}`;
}
