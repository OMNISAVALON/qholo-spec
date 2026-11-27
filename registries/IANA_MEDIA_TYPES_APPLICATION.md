# OMNISAVALON — Ready-to-Submit IANA Media Types Applications (RFC 6838 Vendor Tree)

> **Хроно-Паспорт документа:** Создан: `2026-11-27` • **Реестр:** `https://www.iana.org/form/media-types`  
> **Change Controller / Author:** **Ігор Дєточевський • Игорь Деточевский • Ihor Dietochevskyi (OMNISAVALON • C1)** (`Prague, Czech Republic`)  
> **Published Specification URL:** `https://github.com/OMNISAVALON/qholo-spec`

## 1. Registered Vendor Tree Subtypes (`vnd.omnisavalon.*`)

| Media Type | Extension | Magic Bytes (`offset 0`) | Encoding Considerations |
| :--- | :---: | :--- | :--- |
| `application/vnd.omnisavalon.qholo` | `.qholo` | `AVALON_QHOLO_V8\0` (`offset 0`) | binary |
| `application/vnd.omnisavalon.avl` | `.avl` | `module Avalon... / @avalon_omni_unity_seal` (`offset 0`) | UTF-8 text |
| `application/vnd.omnisavalon.w9p` | `.w9p` | `AVALON_W9P_V9\0` (`offset 0`) | binary |
| `application/vnd.omnisavalon.emo` | `.emo` | `AVALON_EMO_432\0\0` (`offset 0`) | binary |
| `application/vnd.omnisavalon.xeno` | `.xeno` | `AVALON_XENO_432\0` (`offset 0`) | binary |
| `application/vnd.omnisavalon.qfield` | `.qfield` | `AVALON_QFIELD_9\0` (`offset 0`) | binary |

## 2. Exact Field Values for Primary Application (`application/vnd.omnisavalon.qholo`)

| IANA Form Field | Exact Value to Submit |
| :--- | :--- |
| **Type Name** | `application` |
| **Subtype Tree** | `Vendor Tree (vnd. prefix)` |
| **Subtype Name** | `omnisavalon.qholo` *(resulting type: `application/vnd.omnisavalon.qholo`)* |
| **Required Parameters** | `N/A` |
| **Optional Parameters** | `profile` (e.g. `memory`, `zsv-8192`, `model`, `ledger`); never use `q` |
| **Encoding Considerations** | `binary` (16-byte ASCII+NUL header `AVALON_QHOLO_V8\x00`, 32-byte AGLS-432-Phi seal, Origami-folded UTF-8 JSON payload) |
| **Security Considerations** | Non-executable declarative container (`executable_code: false`). Parsers MUST NOT execute arbitrary code from payload fields and SHOULD verify the embedded 32-byte `AGLS-432-Phi` integrity digest prior to deserialization. |
| **Interoperability Considerations** | Platform-independent little-endian/UTF-8 structure readable across Python (`САБ-432`), Rust (`#![no_std]`), and WebAssembly (`WASM32`) reference verifiers. Distinct from HREM Research's TEM plug-in 'qHolo' (uses `.dm3`/`.dm4`) and `.holo` optical/Elixir files. |
| **Published Specification** | `https://github.com/OMNISAVALON/qholo-spec` (and Zenodo CERN DOI once minted) |
| **Applications Usage** | Sovereign AI associative memory, `ZSV-8192` vector containers, offline cryptographic ledgers, and `Avalon.Veritas` / `AVALON.OS` ecosystems. |
| **File Extension(s)** | `.qholo` |
| **Mac File Type Code(s) / UTI** | `org.omnisavalon.qholo` |
| **Person & Email to Contact / Change Controller** | `Ihor Dietochevskyi (Ігор Дєточевський / OMNISAVALON) — <your-email@domain>` |
