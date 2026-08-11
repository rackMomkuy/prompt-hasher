# prompt-hasher

`phash` computes sha256 digests of prompt bodies after a fixed normalization
pass: BOM removal, CRLF to LF, Unicode NFC, trailing whitespace trimming,
blank-line collapsing, and optional case folding. The same prompt checked out
on two machines should hash identically.

    git clone https://github.com/rackMomkuy/prompt-hasher
    node --experimental-strip-types src/cli.ts prompts/*.md

Output is one line per file: digest prefix, normalized size, line count, path.
Pass `--json` for a manifest and `--raw` to hash the bytes as written.
