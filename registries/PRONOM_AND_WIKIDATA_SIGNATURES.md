# OMNISAVALON — PRONOM (UK National Archives) & Wikidata Signature Dossier

> **Хроно-Паспорт документа:** Создан: `2026-11-27` • **Создатель:** **Ігор Дєточевський • Игорь Деточевский • Ihor Dietochevskyi (OMNISAVALON • C1)**  
> **Submission Targets:** `PRONOM New Format Submission (nationalarchives.gov.uk)` & `Wikidata (P1163 MIME, P1195 Ext, P2748 PUID, P4152 Magic)`

## Canonical Byte-Sequence Signatures (DROID / PRONOM Format)

| Extension | MIME Type | BOF Byte Sequence (Hex) | Offset |
| :---: | :--- | :--- | :---: |
| `.qholo` | `application/vnd.omnisavalon.qholo` | `4156414C4F4E5F51484F4C4F5F563800` | `0` (`BOF`) |
| `.w9p` | `application/vnd.omnisavalon.w9p` | `4156414C4F4E5F5739505F563900` | `0` (`BOF`) |
| `.emo` | `application/vnd.omnisavalon.emo` | `4156414C4F4E5F454D4F5F3433320000` | `0` (`BOF`) |
| `.xeno` | `application/vnd.omnisavalon.xeno` | `4156414C4F4E5F58454E4F5F34333200` | `0` (`BOF`) |
| `.qfield` | `application/vnd.omnisavalon.qfield` | `4156414C4F4E5F514649454C445F3900` | `0` (`BOF`) |

## Disambiguation Notes for Archivists
- **`.qholo`**: Zero prior entries in PRONOM/Wikidata. Unrelated to HREM Research `qHolo` plug-in (`.dm3`/`.dm4`).
- **`.emo`**: Offset-0 signature `4156414C4F4E5F454D4F5F3433320000` cleanly separates NGSS-432 empathy packets from 2000s messenger archives.
- **`.xeno`**: Offset-0 signature `4156414C4F4E5F58454E4F5F34333200` + `executable_code: false` designates declarative archival data.
