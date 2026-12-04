export interface Io {
  readonly stdout: (s: string) => void;
  readonly stderr: (s: string) => void;
}

export const processIo: Io = {
  stdout: (s) => process.stdout.write(`${s}\n`),
  stderr: (s) => process.stderr.write(`${s}\n`),
};

export const EXIT = { ok: 0, fail: 1, block: 2, incomplete: 3, usage: 64 } as const;

/** Runs a CLI entry point when the module is executed directly. */
export function main(meta: ImportMeta, fn: (args: string[]) => number): void {
  if (meta.main) process.exit(fn(process.argv.slice(2)));
}
