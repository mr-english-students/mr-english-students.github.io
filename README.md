# mr-english-students.github.io

Offline English-Arabic dictionary app for Mr. English's students:
https://mr-english-students.github.io/

Type a word in English or Arabic and the translation appears; after the first
visit the app works with no internet connection (service worker + installable
PWA).

## Files

- `index.html` - the whole app: page, styles, search and rendering.
- `manifest.json`, `icon-*.png` - installable app metadata and icons.
- `sw.js` - service worker that caches the app and both dictionaries for
  offline use.
- `data/freedict_en_ar.js`, `data/freedict_ar_en.js` - dictionary entries taken
  from FreeDict (GPL-2.0-or-later).
- `data/wiktionary_en_ar.js`, `data/wiktionary_ar_en.js` - dictionary entries
  taken from Wiktionary via kaikki.org (CC BY-SA 4.0).
- `licenses/` - full licence texts.
- `sources/freedict/` - the unmodified FreeDict release archives the data was
  taken from.
- `tools/split-data.js` - script that splits the merged data into the
  per-source files in `data/`.
- `ATTRIBUTION.md` - who the data belongs to, what was changed, and which file
  is under which licence.

## Data

Each entry is `key: {d: <display form>, t: [<translations>]}`. The four files in
`data/` are loaded by `index.html` and joined at load time, so that each file
carries only one licence:

| file | source | licence |
| --- | --- | --- |
| `data/freedict_en_ar.js` | FreeDict eng-ara 0.6.3 | GPL-2.0-or-later |
| `data/wiktionary_en_ar.js` | Wiktionary via kaikki.org | CC BY-SA 4.0 |
| `data/freedict_ar_en.js` | FreeDict ara-eng 0.6.3 | GPL-2.0-or-later |
| `data/wiktionary_ar_en.js` | Wiktionary via kaikki.org | CC BY-SA 4.0 |

Read `ATTRIBUTION.md` before reusing the data.

## Running locally

There is no build step. Serve the directory over HTTP, for example:

```
python3 -m http.server 8000
```

then open http://localhost:8000/ .
