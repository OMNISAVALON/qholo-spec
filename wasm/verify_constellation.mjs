// -*- coding: utf-8 -*-
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadAvalonSabWasm } from "./avalon_sab_wasm.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

async function main() {
  const sab = await loadAvalonSabWasm(fs.readFileSync(path.join(__dirname, "avalon_sab_fast.wasm")));
  const vectorsPath = path.join(ROOT_DIR, "test_vectors", "constellation_test_vectors.json");
  const vectors = JSON.parse(fs.readFileSync(vectorsPath, "utf8"));
  if (!Array.isArray(vectors.specimens) || vectors.specimens.length < 5) {
    throw new Error("Expected at least 5 binary specimens in constellation_test_vectors.json");
  }
  for (const item of vectors.specimens) {
    const raw = Buffer.from(item.specimen_b64, "base64");
    const prefix = Buffer.from(item.magic_hex, "hex");
    if (!raw.subarray(0, prefix.length).equals(prefix)) {
      throw new Error(`Offset-0 magic mismatch for ${item.extension}`);
    }
    const storedHex = raw.subarray(prefix.length, prefix.length + 32).toString("hex");
    if (storedHex !== item.agls_432_phi_hex) {
      throw new Error(`Header seal mismatch for ${item.extension}`);
    }
    const rawDigest = sab.agls432PhiHex(raw);
    if (rawDigest !== item.raw_file_agls_hex) {
      throw new Error(`WASM digest mismatch for ${item.extension}: ${rawDigest} vs ${item.raw_file_agls_hex}`);
    }
  }
  console.log(`Creator: ${vectors.creator}`);
  console.log(`Specimens Verified (WASM32 AGLS-432-Phi): ${vectors.specimens.length}`);
  console.log("VERITAS_CONSTELLATION_VECTORS_OK");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
