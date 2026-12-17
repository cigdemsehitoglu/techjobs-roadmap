// Minimal --flag value parsing for the scripts.

export function parseArgs(argv: string[]): Record<string, string | true> {
  const out: Record<string, string | true> = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith("--")) continue;
    const [key, inline] = arg.slice(2).split("=", 2);
    if (inline !== undefined) out[key] = inline;
    else if (argv[i + 1] && !argv[i + 1].startsWith("--")) out[key] = argv[++i];
    else out[key] = true;
  }
  return out;
}

export function requireString(args: Record<string, string | true>, key: string, hint: string): string {
  const value = args[key];
  if (typeof value !== "string" || !value) {
    console.error(`Missing --${key}. ${hint}`);
    process.exit(2);
  }
  return value;
}

/** The jobs database: --db, else $TECHJOBS_DB. */
export function dbPath(args: Record<string, string | true>): string {
  const value = typeof args.db === "string" ? args.db : process.env.TECHJOBS_DB;
  if (!value) {
    console.error("Pass the jobs database with --db <path/to/job-hub.db> (or set TECHJOBS_DB).");
    process.exit(2);
  }
  return value;
}
