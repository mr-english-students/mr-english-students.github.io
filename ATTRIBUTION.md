# Sources, attribution and licences

"Mr. English's students" (https://mr-english-students.github.io/) is a free,
offline English-Arabic dictionary for students. The word list is built from two
open dictionaries. Each source keeps its own licence, so the data in `data/` is
split by source: every file carries a single licence.

## 1. Wiktionary, via the kaikki.org extract - CC BY-SA 4.0

- Work: the English Wiktionary, https://en.wiktionary.org/ , written by the
  Wiktionary contributors.
- Machine-readable extract: https://kaikki.org/ , which publishes structured
  data extracted from the English Wiktionary dump with Wiktextract (Tatu
  Ylonen). If you reuse this part in academic work, please cite: Tatu Ylonen,
  "Wiktextract: Wiktionary as Machine-Readable Structured Data", LREC 2022,
  pp. 1317-1325.
- Licence: Creative Commons Attribution-ShareAlike 4.0 International
  (CC BY-SA 4.0), https://creativecommons.org/licenses/by-sa/4.0/ .
  Full text: `licenses/CC-BY-SA-4.0.txt`. (Wiktionary text is also published
  under the GFDL; this project uses it under CC BY-SA 4.0 only.)
- Files: `data/wiktionary_en_ar.js` and `data/wiktionary_ar_en.js`. They are an
  adaptation of Wiktionary text (translation glosses only) and are offered
  under CC BY-SA 4.0.
- Changes: see "What was changed" below.

## 2. FreeDict eng-ara and ara-eng 0.6.3 - GPL-2.0-or-later

- Works: FreeDict English-Arabic dictionary 0.6.3 (87,424 headwords) and
  FreeDict Arabic-English dictionary 0.6.3 (52,996 headwords),
  https://freedict.org/ , both released 2017-11-21 and derived from the
  Arabeyes.org Wordlist project, https://www.arabeyes.org/ .
- Copyright: (C) 1999-2017 by the various authors of those dictionaries
  (Arabeyes.org contributors; the upstream files list them).
- Licence: GNU General Public License, version 2 or (at your option) any later
  version. Full text: `licenses/GPL-2.0.txt`. The upstream licence statement and
  the Arabeyes.org disclaimer are in `licenses/freedict-COPYING.txt`.
- Upstream source: the unmodified release archives are kept in
  `sources/freedict/` (checksums verified against
  https://freedict.org/freedict-database.json ). The data files themselves are
  the preferred form for modification of the derived dictionaries.
- Files: `data/freedict_en_ar.js` and `data/freedict_ar_en.js`, plus the
  FreeDict-derived glosses inside them. They are distributed under
  GPL-2.0-or-later, like the upstream data.
- Changes: see "What was changed" below.

## What was changed

The two sources were merged into the app's compact format. Compared with the
upstream files:

1. FreeDict: the `<orth>` and `<quote>` elements were read out of the TEI files
   `eng-ara.tei` and `ara-eng.tei`; everything else in those files (parts of
   speech, sense structure, headers) was dropped.
2. Wiktionary: only the Arabic/English translation glosses were kept, from the
   kaikki.org extract; example sentences, etymology, audio and other fields were
   dropped.
3. English headwords were lower-cased and whitespace-normalised. Arabic
   headwords had the diacritics (harakat), tatweel and the alef variants
   (alef with hamza above/below and alef with madda) normalised, so several
   spellings of one word share an entry. Because of this, some upstream
   headwords are folded together, and a few upstream entries are not present in
   the app data at all.
4. Glosses of the same headword from both sources were put into one entry, with
   duplicates removed.
5. The result is served as four files: the FreeDict-derived part and the
   Wiktionary-derived part of each direction, kept apart so that each file
   carries one licence. The browser joins them at load time; the displayed
   entry is the same as before the split.
6. The dictionary data is generated outside this repository. The repository does
   not contain the original merge script; `tools/split-data.js` is the script
   that separated the two sources into the current files, and it is kept here so
   the split can be repeated or audited.

Dates: the data was first published on 2026-12-03; it was split into the
per-source files on 2026-12-04.

## No endorsement

This app is an independent student project. It is not affiliated with,
sponsored by or endorsed by Wiktionary, the Wikimedia Foundation, kaikki.org,
FreeDict or Arabeyes.org. The names of those projects are used only to credit
them as sources.

## Warranty

The dictionaries are provided as they are, with no warranty of any kind, as
stated by the licences above. Translations may be incomplete or wrong; check
anything important against another dictionary.

---

## بالعربي

التطبيق ده قاموس إنجليزي ⇄ عربي مجاني وبيشتغل بدون إنترنت لطلبة Mr. English.
بياناته جاية من مصدرين مفتوحين:

- **Wiktionary** (https://en.wiktionary.org/) عن طريق بيانات https://kaikki.org/ ،
  والترخيص Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0).
- **FreeDict** قاموس إنجليزي-عربي وعربي-إنجليزي إصدار 0.6.3
  (https://freedict.org/)، أصله من مشروع Arabeyes.org، والترخيص
  GNU GPL الإصدار 2 أو أي إصدار أحدث.

الملفات في مجلد `data/` مقسومة حسب المصدر، كل ملف بترخيصه. تفاصيل التعديلات
والتراخيص الكاملة في `ATTRIBUTION.md` ومجلد `licenses/`. التطبيق مش تابع ولا
معتمد من أي من المشاريع دي.
