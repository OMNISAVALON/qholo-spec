// -*- coding: utf-8 -*-
/**
 * ⚡ AVALON САБ-432 WASM32 MICRO-RUNTIME (Zero-Dependency ES Module)
 * ====================================================================
 * Лёгкий чистый JS-мост (~4 КБ) для исполнения `avalon_sab_fast.wasm` (ABI 43202)
 * в любом современном браузере и Node.js при нулевых внешних зависимостях.
 *
 * Создатель: Ігор Дєточевський • Игорь Деточевский • Ihor Dietochevskyi (OMNISAVALON • C1)
 */

const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder("utf-8", { fatal: true });

function toBytes(input) {
  if (input instanceof Uint8Array) {
    return input;
  }
  if (input instanceof ArrayBuffer) {
    return new Uint8Array(input);
  }
  if (ArrayBuffer.isView(input)) {
    return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  }
  if (typeof input === "string") {
    return TEXT_ENCODER.encode(input);
  }
  throw new TypeError("Expected string, Uint8Array, ArrayBufferView, or ArrayBuffer");
}

function bytesToHex(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

/**
 * Загружает `avalon_sab_fast.wasm` и возвращает высокоуровневый API САБ-432.
 * @param {ArrayBuffer | Uint8Array | WebAssembly.Module} wasmBytes
 */
export async function loadAvalonSabWasm(wasmBytes) {
  let instance;
  if (wasmBytes instanceof WebAssembly.Module) {
    instance = await WebAssembly.instantiate(wasmBytes, {});
  } else {
    const raw = toBytes(wasmBytes);
    const instantiated = await WebAssembly.instantiate(raw, {});
    instance = instantiated.instance;
  }

  const exports = instance.exports;
  const required = [
    "memory",
    "avalon_sab_abi_version",
    "avalon_wasm_arena_ptr",
    "avalon_wasm_arena_cap",
    "avalon_wasm_reset",
    "avalon_wasm_alloc",
    "agls_432_phi_digest",
    "omni_unity_xor_stream",
    "fft_radix2_f64",
    "envelope_b64_encode",
    "envelope_b64_decode",
    "zsv_dot_and_l2_norm_f64",
    "quantum_u3_apply_f64",
    "quantum_cu3_apply_f64",
  ];
  for (const name of required) {
    if (!(name in exports)) {
      throw new Error(`Missing required WASM export: ${name}`);
    }
  }

  const u8 = () => new Uint8Array(exports.memory.buffer);
  const f64View = (ptr, len) => new Float64Array(exports.memory.buffer, ptr, len);

  const alloc = (byteLen, align = 1) => {
    const ptr = exports.avalon_wasm_alloc(byteLen >>> 0, align >>> 0);
    if (ptr === 0) {
      const cap = exports.avalon_wasm_arena_cap();
      throw new RangeError(`AVALON WASM arena overflow: requested ${byteLen} bytes (arena capacity=${cap})`);
    }
    return ptr >>> 0;
  };

  const abiVersion = () => exports.avalon_sab_abi_version() >>> 0;

  const arenaCapacity = () => exports.avalon_wasm_arena_cap() >>> 0;

  const agls432PhiBytes = (input) => {
    const bytes = toBytes(input);
    exports.avalon_wasm_reset();
    const inPtr = bytes.length > 0 ? alloc(bytes.length, 1) : 0;
    if (bytes.length > 0) {
      u8().set(bytes, inPtr);
    }
    const outPtr = alloc(32, 1);
    const rc = exports.agls_432_phi_digest(inPtr, bytes.length >>> 0, outPtr);
    if (rc !== 0) {
      throw new Error(`agls_432_phi_digest failed with code ${rc}`);
    }
    return u8().slice(outPtr, outPtr + 32);
  };

  const agls432PhiHex = (input) => bytesToHex(agls432PhiBytes(input));

  const omniUnityXorStream = (input, seed32, nonce32) => {
    const data = toBytes(input);
    const seed = toBytes(seed32);
    const nonce = toBytes(nonce32);
    if (seed.length !== 32 || nonce.length !== 32) {
      throw new RangeError("seed32 and nonce32 must each be exactly 32 bytes");
    }
    if (data.length === 0) {
      return new Uint8Array(0);
    }
    exports.avalon_wasm_reset();
    const seedPtr = alloc(32, 1);
    const noncePtr = alloc(32, 1);
    const inPtr = alloc(data.length, 1);
    const outPtr = alloc(data.length, 1);
    const mem = u8();
    mem.set(seed, seedPtr);
    mem.set(nonce, noncePtr);
    mem.set(data, inPtr);
    const rc = exports.omni_unity_xor_stream(seedPtr, noncePtr, inPtr, outPtr, data.length >>> 0);
    if (rc !== 0) {
      throw new Error(`omni_unity_xor_stream failed with code ${rc}`);
    }
    return u8().slice(outPtr, outPtr + data.length);
  };

  const envelopeB64Encode = (input, options = {}) => {
    const { urlsafe = false, pad = true } = options;
    const data = toBytes(input);
    if (data.length === 0) {
      return "";
    }
    const outCap = Math.ceil(data.length / 3) * 4 + 4;
    exports.avalon_wasm_reset();
    const inPtr = alloc(data.length, 1);
    const outPtr = alloc(outCap, 1);
    u8().set(data, inPtr);
    const written = exports.envelope_b64_encode(
      inPtr,
      data.length >>> 0,
      outPtr,
      outCap >>> 0,
      urlsafe ? 1 : 0,
      pad ? 1 : 0,
    );
    if (written < 0) {
      throw new Error(`envelope_b64_encode failed with code ${written}`);
    }
    return TEXT_DECODER.decode(u8().subarray(outPtr, outPtr + written));
  };

  const envelopeB64Decode = (b64Str, options = {}) => {
    const { strictStd = true, validate = true } = options;
    const inBytes = toBytes(b64Str);
    if (inBytes.length === 0) {
      return new Uint8Array(0);
    }
    const outCap = Math.ceil(inBytes.length / 4) * 3 + 4;
    exports.avalon_wasm_reset();
    const inPtr = alloc(inBytes.length, 1);
    const outPtr = alloc(outCap, 1);
    u8().set(inBytes, inPtr);
    const written = exports.envelope_b64_decode(
      inPtr,
      inBytes.length >>> 0,
      outPtr,
      outCap >>> 0,
      strictStd ? 1 : 0,
      validate ? 1 : 0,
    );
    if (written < 0) {
      throw new Error(`Invalid Base64 envelope (code ${written})`);
    }
    return u8().slice(outPtr, outPtr + written);
  };

  const fftRadix2 = (reArr, imArr, inverse = false) => {
    const n = reArr.length;
    if (imArr.length !== n) {
      throw new RangeError("reArr and imArr must have equal length");
    }
    if (n === 0 || (n & (n - 1)) !== 0) {
      throw new RangeError("FFT length must be a power of 2");
    }
    exports.avalon_wasm_reset();
    const byteLen = n * 8;
    const rePtr = alloc(byteLen, 8);
    const imPtr = alloc(byteLen, 8);
    f64View(rePtr, n).set(reArr);
    f64View(imPtr, n).set(imArr);
    const rc = exports.fft_radix2_f64(rePtr, imPtr, n >>> 0, inverse ? 1 : 0);
    if (rc !== 0) {
      throw new Error(`fft_radix2_f64 failed with code ${rc}`);
    }
    return {
      re: f64View(rePtr, n).slice(),
      im: f64View(imPtr, n).slice(),
    };
  };

  const zsvDotAndL2 = (aArr, bArr = null) => {
    const n = aArr.length;
    if (bArr !== null && bArr.length !== n) {
      throw new RangeError("aArr and bArr must have equal length");
    }
    if (n === 0) {
      return { dot: 0.0, normA: 0.0, normB: 0.0 };
    }
    exports.avalon_wasm_reset();
    const byteLen = n * 8;
    const aPtr = alloc(byteLen, 8);
    f64View(aPtr, n).set(aArr);
    let bPtr = 0;
    if (bArr !== null) {
      bPtr = alloc(byteLen, 8);
      f64View(bPtr, n).set(bArr);
    }
    const outDotPtr = alloc(8, 8);
    const outNormAPtr = alloc(8, 8);
    const outNormBPtr = alloc(8, 8);
    const rc = exports.zsv_dot_and_l2_norm_f64(aPtr, bPtr, n >>> 0, outDotPtr, outNormAPtr, outNormBPtr);
    if (rc !== 0) {
      throw new Error(`zsv_dot_and_l2_norm_f64 failed with code ${rc}`);
    }
    return {
      dot: f64View(outDotPtr, 1)[0],
      normA: f64View(outNormAPtr, 1)[0],
      normB: f64View(outNormBPtr, 1)[0],
    };
  };

  const quantumU3Apply = (theta, phi, lam, re2, im2) => {
    if (re2.length !== 2 || im2.length !== 2) {
      throw new RangeError("quantumU3Apply requires length-2 arrays");
    }
    exports.avalon_wasm_reset();
    const rePtr = alloc(16, 8);
    const imPtr = alloc(16, 8);
    f64View(rePtr, 2).set(re2);
    f64View(imPtr, 2).set(im2);
    const rc = exports.quantum_u3_apply_f64(Number(theta), Number(phi), Number(lam), rePtr, imPtr);
    if (rc !== 0) {
      throw new Error(`quantum_u3_apply_f64 failed with code ${rc}`);
    }
    return {
      re: f64View(rePtr, 2).slice(),
      im: f64View(imPtr, 2).slice(),
    };
  };

  const quantumCu3Apply = (theta, phi, lam, controlIdx, re4, im4) => {
    if (re4.length !== 4 || im4.length !== 4) {
      throw new RangeError("quantumCu3Apply requires length-4 arrays");
    }
    exports.avalon_wasm_reset();
    const rePtr = alloc(32, 8);
    const imPtr = alloc(32, 8);
    f64View(rePtr, 4).set(re4);
    f64View(imPtr, 4).set(im4);
    const rc = exports.quantum_cu3_apply_f64(
      Number(theta),
      Number(phi),
      Number(lam),
      controlIdx | 0,
      rePtr,
      imPtr,
    );
    if (rc !== 0) {
      throw new Error(`quantum_cu3_apply_f64 failed with code ${rc}`);
    }
    return {
      re: f64View(rePtr, 4).slice(),
      im: f64View(imPtr, 4).slice(),
    };
  };

  return {
    abiVersion,
    arenaCapacity,
    agls432PhiBytes,
    agls432PhiHex,
    omniUnityXorStream,
    envelopeB64Encode,
    envelopeB64Decode,
    fftRadix2,
    zsvDotAndL2,
    quantumU3Apply,
    quantumCu3Apply,
  };
}
