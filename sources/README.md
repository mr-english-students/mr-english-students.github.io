# Upstream source archives

Unmodified FreeDict releases that the dictionary data was taken from:

- `freedict-eng-ara-0.6.3.src.tar.xz` - FreeDict English-Arabic 0.6.3
  (87,424 headwords), SHA-512 verified against
  https://freedict.org/freedict-database.json
- `freedict-ara-eng-0.6.3.src.tar.xz` - FreeDict Arabic-English 0.6.3
  (52,996 headwords), SHA-512 verified against the same file

Each archive holds the TEI source (`*.tei`), the `COPYING` file with the
Arabeyes.org disclaimer and the GNU GPL text, `AUTHORS`, `README`, `Makefile`
and the FreeDict schema files. Extract with:

```
tar xf freedict-eng-ara-0.6.3.src.tar.xz
```

Licence: GPL-2.0-or-later, see `../../licenses/`. The Wiktionary data comes from
kaikki.org and is not archived here; its attribution is in
`../../ATTRIBUTION.md`.
