import pc from "picocolors";
import { addFingerprintToConfig } from "@gitveil/scanner";

export async function handleAllow(fingerprintOrId: string): Promise<number> {
  if (!fingerprintOrId || fingerprintOrId.trim().length < 6) {
    console.error(pc.red("\nError: Please specify a valid finding ID or fingerprint to allow."));
    console.error(`Usage: ${pc.cyan("gitveil allow <fingerprint>")}\n`);
    return 1;
  }

  try {
    const cwd = process.cwd();
    await addFingerprintToConfig(cwd, fingerprintOrId.trim());

    console.log(pc.green(`\n✓ Finding "${fingerprintOrId.trim()}" added to gitveil.config.json allowlist.`));
    console.log(pc.dim("Gitveil will now ignore this finding during future scans.\n"));
    return 0;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(pc.red(`\nFailed to update allowlist: ${msg}\n`));
    return 2;
  }
}
