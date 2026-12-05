# peptide-calculators

Two dependency-free calculators for peptide sourcing work:

- **Molecular weight from a one-letter sequence**: the sum of average residue masses of the 20 standard amino acids, plus one water molecule.
- **Dilution (C1V1 = C2V2)**: the volume of stock needed to reach a target concentration at a given final volume.

The constants and formulas are the same as in the free calculators at [zhongtide.com/tools](https://zhongtide.com/tools/?utm_source=github.com&utm_medium=referral&utm_campaign=peptide-calculators).
Zero dependencies, ES modules, runs in Node.js 18+ and in the browser, and ships its own TypeScript declarations.

## Install

```sh
npm install peptide-calculators
```

Or straight from the source repository:

```sh
npm install github:foxdock/peptide-calculators
```

## Use online, without installing

Both calculators also run in the browser, with the same arithmetic: [Peptide calculators at zhongtide.com](https://zhongtide.com/tools/?utm_source=github.com&utm_medium=referral&utm_campaign=peptide-calculators).

## Quick start

```js
import {
  molecularWeightFromSequence,
  formatMolecularWeight,
  dilution,
  formatDilution,
} from "peptide-calculators";

formatMolecularWeight(molecularWeightFromSequence("GHK"));
// "GHK: average molecular weight ≈ 340.38 Da (average masses, free acid/free base basis; verify on COA)."

formatDilution(dilution({ stockConcentration: 10, targetConcentration: 2, finalVolume: 5 }));
// "Take 1.000 mL of stock and dilute to 5 mL → 2 mg/mL."
```

## API

Every calculation returns a value with an `ok` field, so failures are values rather than exceptions.

### `normalizeSequence(input: string): string`

Uppercases the input and drops everything that is not an A–Z letter (spaces, hyphens, digits, line breaks).

### `molecularWeightFromSequence(input: string)`

Returns `{ ok: true, sequence, molecularWeightDa }`, or `{ ok: false, error: "EMPTY_SEQUENCE" }`,
or `{ ok: false, error: "UNKNOWN_RESIDUES", sequence, unknownResidues }` when the sequence contains
letters outside the 20 standard one-letter codes. Unknown residues are reported, never silently skipped.

### `formatMolecularWeight(result, digits = 2): string`

Renders either outcome as a sentence.

### `dilution({ stockConcentration, targetConcentration, finalVolume })`

Solves `V1 = (C2 × V2) / C1`. Inputs may be numbers or numeric strings and must use consistent
concentration and volume units. Returns `{ ok: true, stockVolume, finalVolume, stockConcentration, targetConcentration }`,
`{ ok: false, error: "NON_POSITIVE_INPUTS" }` or `{ ok: false, error: "TARGET_EXCEEDS_STOCK" }`.

### `formatDilution(result, digits = 3): string`

Renders either outcome as a sentence (mg/mL and mL).

### Constants

`RESIDUE_MASS_DA` (average residue masses of the 20 standard amino acids) and `WATER_MASS_DA` (18.015).

## What the results do and do not mean

**Molecular weight.** The estimate is the sum of average residue masses for the 20 standard amino acids, plus one water molecule for an unmodified linear chain. It is a sequence-based theoretical value, not a measured result from your material. It does not account for terminal modifications, cyclization, branching, nonstandard residues, counterions, residual water or isotope distribution. For those structures, use the appropriate structural calculation and confirm identity by the agreed analytical method. A matching theoretical value also does not establish purity or net peptide content.

**Dilution.** C1V1 = C2V2 keeps the amount of solute constant when a stock is diluted. The result is arithmetic only. It does not verify solubility, stability, assay basis, losses during handling or suitability for a particular process. Use the batch COA and your approved procedure to determine the actual concentration basis and controls.

Before relying on a number, confirm the exact sequence and every modification, and whether a stock concentration refers to gross powder mass, net peptide content or another assay basis.

## Development

```sh
npm test
```

Tests use Node.js's built-in runner; there is nothing to install.

## License

[MIT](LICENSE) © 2026 FoxDock Limited

## About

Maintained by [FoxDock Limited](https://github.com/foxdock), a Hong Kong-registered B2B supplier of peptide raw materials ([website](https://zhongtide.com), [LinkedIn](https://www.linkedin.com/company/foxdock/)). Questions and corrections are welcome through [issues](https://github.com/foxdock/peptide-calculators/issues).
