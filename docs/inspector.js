import { loadAvalonSabWasm } from "./wasm/avalon_sab_wasm.mjs";

const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder("utf-8", { fatal: false });
const STRUCTURAL_MOTIFS = [
  '"session_id":', '"timestamp":', '"metadata_json":', '"essence_summary":',
  '"fact_anchors_json":', '"synaptic_weight":', '"absorbed_steps_count":', '"updated_at":',
  '"created_at":', '"security_tier":', '"harmonic_sig":', '"problem_description":',
  '"solution_or_rule":', '"confidence_score":', '"subconscious_essences":', '"lessons_learned":',
  '"system_diagnostics":', '"cognitive_logs":', '"system_config":', '"default_vibe_session"',
  '"primary_session"', '"Avalon Assistant"', '"AVALON Sovereign World Model', '"v3.0-Genesis"',
];
const MAGICS = [
  { ext: ".qholo", magic: "AVALON_QHOLO_V8\0", sealOfFolded: false },
  { ext: ".w9p", magic: "AVALON_W9P_V9\0", sealOfFolded: true },
  { ext: ".emo", magic: "AVALON_EMO_432\0\0", sealOfFolded: false },
  { ext: ".xeno", magic: "AVALON_XENO_432\0", sealOfFolded: false },
  { ext: ".qfield", magic: "AVALON_QFIELD_9\0", sealOfFolded: false },
];

function startsWithAscii(bytes, ascii) {
  if (bytes.length < ascii.length) return false;
  for (let i = 0; i < ascii.length; i++) {
    if (bytes[i] !== ascii.charCodeAt(i)) return false;
  }
  return true;
}

function bytesToHex(bytes) {
  let s = "";
  for (const b of bytes) s += b.toString(16).padStart(2, "0");
  return s;
}

function foldOrigami(rawBytes, magicStr) {
  let text = TEXT_DECODER.decode(rawBytes).replaceAll("\x01", "\x01\x01");
  for (let i = 0; i < STRUCTURAL_MOTIFS.length; i++) {
    text = text.replaceAll(STRUCTURAL_MOTIFS[i], `\x01${String.fromCharCode(65 + i)}`);
  }
  const magicBytes = Uint8Array.from(magicStr, (ch) => ch.charCodeAt(0));
  const body = TEXT_ENCODER.encode(text);
  const out = new Uint8Array(magicBytes.length + body.length);
  out.set(magicBytes, 0);
  out.set(body, magicBytes.length);
  return out;
}

function unfoldOrigami(foldedBytes) {
  let body = foldedBytes;
  for (const prefix of ["AVALON_QHOLO_V8\0", "AVALON_ORIGAMI_W8\0"]) {
    if (startsWithAscii(foldedBytes, prefix)) {
      body = foldedBytes.slice(prefix.length);
      break;
    }
  }
  let text = TEXT_DECODER.decode(body);
  if (!text.includes("\x01")) return body;
  const sentinel = "\x02\x03\x02";
  text = text.replaceAll("\x01\x01", sentinel);
  for (let i = 0; i < STRUCTURAL_MOTIFS.length; i++) {
    text = text.replaceAll(`\x01${String.fromCharCode(65 + i)}`, STRUCTURAL_MOTIFS[i]);
  }
  text = text.replaceAll(sentinel, "\x01");
  return TEXT_ENCODER.encode(text);
}

// Tabs + find-in-page beforematch sync
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

function activateTab(tab, shouldFocus = false) {
  for (const t of tabs) {
    const selected = t === tab;
    t.setAttribute("aria-selected", selected ? "true" : "false");
  }
  for (const p of panels) {
    const owns = p.getAttribute("aria-labelledby") === tab.id;
    if (owns) {
      p.removeAttribute("hidden");
      p.setAttribute("tabindex", "0");
    } else {
      p.setAttribute("hidden", "until-found");
      p.removeAttribute("tabindex");
    }
  }
  tab.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" });
  if (shouldFocus) tab.focus();
}

for (const tab of tabs) {
  tab.addEventListener("click", () => activateTab(tab, false));
  tab.addEventListener("keydown", (ev) => {
    const idx = tabs.indexOf(tab);
    if (ev.key === "ArrowRight") activateTab(tabs[(idx + 1) % tabs.length], true);
    if (ev.key === "ArrowLeft") activateTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
  });
}

for (const panel of panels) {
  panel.addEventListener("beforematch", () => {
    const owner = tabs.find((t) => t.id === panel.getAttribute("aria-labelledby"));
    if (owner) activateTab(owner, false);
  });
}

// Copy buttons via Invoker Commands + fallback + VoiceOver deduplication
const copyTimers = new WeakMap();
let lastCopyMessage = "";

function reportCopy(button, ok) {
  const tip = button.nextElementSibling;
  clearTimeout(copyTimers.get(button));
  button.removeAttribute("data-copied");
  button.removeAttribute("data-failed");
  let message = ok ? "Copied" : "Copy failed";
  if (message === lastCopyMessage) message += "\u00A0";
  lastCopyMessage = message;
  tip.textContent = "";
  void button.offsetWidth;
  button.setAttribute(ok ? "data-copied" : "data-failed", "");
  requestAnimationFrame(() => {
    tip.textContent = message;
  });
  copyTimers.set(button, setTimeout(() => {
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    tip.textContent = "";
  }, 2000));
}

async function copyTargetText(button, target) {
  const text = target.matches("input, textarea") ? target.value : target.innerText.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    reportCopy(button, true);
  } catch {
    reportCopy(button, false);
  }
}

document.addEventListener("command", (event) => {
  if (String(event.command || "").startsWith("--copy") && event.source && event.target) {
    copyTargetText(event.source, event.target);
  }
}, true);

if (!("CommandEvent" in window)) {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented) return;
    const button = event.target.closest('button[command^="--copy"]');
    if (!button) return;
    const target = document.getElementById(button.getAttribute("commandfor") || "");
    if (target) copyTargetText(button, target);
  });
}

// WASM32 Boot + Inspection + Specimen Synthesis
const outEl = document.getElementById("inspect-output");
let sab = null;

async function bootWasm() {
  const resp = await fetch("./wasm/avalon_sab_fast.wasm");
  const bytes = await resp.arrayBuffer();
  sab = await loadAvalonSabWasm(bytes);
  outEl.textContent = `WASM32 SAB-432 Ready (ABI ${sab.abiVersion()}, arena ${sab.arenaCapacity()} bytes).\nSelect a file or click 'Verify Official Test Vectors'.`;
}

function inspectBinaryBytes(bytes, name) {
  for (const spec of MAGICS) {
    if (startsWithAscii(bytes, spec.magic) && bytes.length > spec.magic.length + 32) {
      const off = spec.magic.length;
      const storedHex = bytesToHex(bytes.slice(off, off + 32));
      const folded = bytes.slice(off + 32);
      const unfolded = unfoldOrigami(folded);
      const computedHex = spec.sealOfFolded ? sab.agls432PhiHex(folded) : sab.agls432PhiHex(unfolded);
      return {
        file: name,
        extension_detected: spec.ext,
        offset_zero_magic: spec.magic.replaceAll("\0", "\\0"),
        integrity_verified: storedHex === computedHex,
        stored_agls_432_phi: storedHex,
        computed_agls_432_phi: computedHex,
        unfolded_preview: TEXT_DECODER.decode(unfolded).slice(0, 700),
      };
    }
  }
  const text = TEXT_DECODER.decode(bytes);
  return {
    file: name,
    raw_bytes: bytes.length,
    agls_432_phi_raw: sab.agls432PhiHex(bytes),
    preview: text.slice(0, 700),
  };
}

document.getElementById("file-input")?.addEventListener("change", async (ev) => {
  const f = ev.target.files?.[0];
  if (!f || !sab) return;
  const buf = new Uint8Array(await f.arrayBuffer());
  outEl.textContent = JSON.stringify(inspectBinaryBytes(buf, f.name), null, 2);
});

document.getElementById("verify-vectors-btn")?.addEventListener("click", () => {
  if (!sab) return;
  const rawEl = document.getElementById("test-vectors-data");
  const vecs = JSON.parse(rawEl?.textContent || "{}");
  const results = (vecs.specimens || []).map((item) => {
    const bin = Uint8Array.from(atob(item.specimen_b64), (c) => c.charCodeAt(0));
    const res = inspectBinaryBytes(bin, `specimen${item.extension}`);
    return {
      extension: item.extension,
      expected_agls_hex: item.agls_432_phi_hex,
      wasm_digest_match: res.computed_agls_432_phi === item.agls_432_phi_hex || res.agls_432_phi_raw === item.agls_432_phi_hex,
      integrity_verified: res.integrity_verified,
    };
  });
  outEl.textContent = JSON.stringify({ wasm_abi: sab.abiVersion(), verified_vectors: results }, null, 2);
});

for (const btn of document.querySelectorAll(".spec-btn")) {
  btn.addEventListener("click", () => {
    if (!sab) return;
    const ext = btn.getAttribute("data-ext") || ".qholo";
    const spec = MAGICS.find((m) => m.ext === ext);
    if (!spec) return;
    let payloadObj = { intent: "OMNISAVALON Specimen", resonance_hz: 432.0 };
    try {
      payloadObj = JSON.parse(document.getElementById("custom-json-note")?.value || "{}");
    } catch {
      payloadObj = { note: document.getElementById("custom-json-note")?.value || "" };
    }
    const envObj = {
      format_family: "OMNISAVALON_SOVEREIGN_CONSTELLATION",
      extension: ext,
      creator: "Ігор Дєточевський • Игорь Деточевский • Ihor Dietochevskyi (OMNISAVALON • C1)",
      executable_code: false,
      resonance_hz: 432.0,
      payload: payloadObj,
    };
    const unfolded = TEXT_ENCODER.encode(JSON.stringify(envObj));
    const folded = foldOrigami(unfolded, "AVALON_QHOLO_V8\0");
    const sealBytes = spec.sealOfFolded ? sab.agls432PhiBytes(folded) : sab.agls432PhiBytes(unfolded);
    const magicBytes = Uint8Array.from(spec.magic, (ch) => ch.charCodeAt(0));
    const out = new Uint8Array(magicBytes.length + 32 + folded.length);
    out.set(magicBytes, 0);
    out.set(sealBytes, magicBytes.length);
    out.set(folded, magicBytes.length + 32);
    const blob = new Blob([out], { type: "application/octet-stream" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `omnisavalon_specimen${ext}`;
    a.click();
    outEl.textContent = JSON.stringify(inspectBinaryBytes(out, `omnisavalon_specimen${ext}`), null, 2);
  });
}

bootWasm().catch((err) => {
  outEl.textContent = `WASM Init Notice: ${err?.message || err}`;
});
