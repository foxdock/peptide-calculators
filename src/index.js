/**
 * peptide-calculators
 *
 * Two dependency-free calculators for peptide sourcing work:
 *   - molecular weight estimated from a one-letter amino-acid sequence
 *   - dilution arithmetic (C1V1 = C2V2)
 *
 * The constants and formulas are identical to the free calculators at https://zhongtide.com/tools/.
 * Both are estimates: results must be confirmed against the batch certificate of analysis (COA).
 */

/**
 * Average residue masses (Da) of the 20 standard amino acids — chemical constants.
 * @type {Readonly<Record<string, number>>}
 */
export const RESIDUE_MASS_DA = Object.freeze({
  A: 71.0788, R: 156.1875, N: 114.1038, D: 115.0886, C: 103.1388,
  E: 129.1155, Q: 128.1307, G: 57.0519, H: 137.1411, I: 113.1594,
  L: 113.1594, K: 128.1741, M: 131.1926, F: 147.1766, P: 97.1167,
  S: 87.0782, T: 101.1051, W: 186.2132, Y: 163.1760, V: 99.1326,
});

/**
 * Average mass of one water molecule (Da), added once for an unmodified linear chain.
 * @type {number}
 */
export const WATER_MASS_DA = 18.015;

/**
 * Uppercases the input and drops everything that is not an A–Z letter
 * (spaces, hyphens, digits, newlines), the same way the online calculator cleans its input.
 * @param {string} input
 * @returns {string}
 */
export function normalizeSequence(input) {
  return String(input ?? "").toUpperCase().replace(/[^A-Z]/g, "");
}

/**
 * Estimates the average molecular weight of an unmodified linear peptide from its one-letter sequence.
 *
 * The estimate is the sum of average residue masses for the 20 standard amino acids, plus one water
 * molecule. It does not account for terminal modifications, cyclization, branching, nonstandard
 * residues, counterions, residual water or isotope distribution, and it does not establish purity
 * or net peptide content.
 *
 * @param {string} input One-letter sequence, e.g. "GHK"
 * @returns {{
 *   ok: true,
 *   sequence: string,
 *   molecularWeightDa: number
 * } | {
 *   ok: false,
 *   error: "EMPTY_SEQUENCE"
 * } | {
 *   ok: false,
 *   error: "UNKNOWN_RESIDUES",
 *   sequence: string,
 *   unknownResidues: string[]
 * }}
 */
export function molecularWeightFromSequence(input) {
  const sequence = normalizeSequence(input);
  if (!sequence) return { ok: false, error: "EMPTY_SEQUENCE" };
  let molecularWeightDa = WATER_MASS_DA;
  const unknown = new Set();
  for (const residue of sequence) {
    if (Object.hasOwn(RESIDUE_MASS_DA, residue)) molecularWeightDa += RESIDUE_MASS_DA[residue];
    else unknown.add(residue);
  }
  if (unknown.size > 0) return { ok: false, error: "UNKNOWN_RESIDUES", sequence, unknownResidues: [...unknown] };
  return { ok: true, sequence, molecularWeightDa };
}

/**
 * Solves C1V1 = C2V2 for the volume of stock needed: V1 = (C2 × V2) / C1.
 *
 * The inputs must use consistent concentration and volume units (for example mg/mL and mL). The
 * result is arithmetic only: it does not verify solubility, stability, assay basis, losses during
 * handling or suitability for a particular process.
 *
 * @param {{
 *   stockConcentration: number | string,
 *   targetConcentration: number | string,
 *   finalVolume: number | string
 * }} input
 * @returns {{
 *   ok: true,
 *   stockVolume: number,
 *   finalVolume: number,
 *   stockConcentration: number,
 *   targetConcentration: number
 * } | {
 *   ok: false,
 *   error: "NON_POSITIVE_INPUTS" | "TARGET_EXCEEDS_STOCK"
 * }}
 */
export function dilution({ stockConcentration, targetConcentration, finalVolume }) {
  const c1 = Number(stockConcentration);
  const c2 = Number(targetConcentration);
  const v2 = Number(finalVolume);
  if (![c1, c2, v2].every((n) => Number.isFinite(n) && n > 0)) return { ok: false, error: "NON_POSITIVE_INPUTS" };
  if (c2 > c1) return { ok: false, error: "TARGET_EXCEEDS_STOCK" };
  return { ok: true, stockVolume: (c2 * v2) / c1, finalVolume: v2, stockConcentration: c1, targetConcentration: c2 };
}

/**
 * Renders a molecular-weight result the way the online calculator shows it.
 * @param {ReturnType<typeof molecularWeightFromSequence>} result
 * @param {number} [digits=2] decimal places for the mass
 * @returns {string}
 */
export function formatMolecularWeight(result, digits = 2) {
  if (!result.ok) {
    if (result.error === "EMPTY_SEQUENCE") return "Enter a sequence first.";
    return `Unknown residue(s): ${result.unknownResidues.join(", ")} — use standard one-letter codes only.`;
  }
  return `${result.sequence}: average molecular weight ≈ ${result.molecularWeightDa.toFixed(digits)} Da (average masses, free acid/free base basis; verify on COA).`;
}

/**
 * Renders a dilution result the way the online calculator shows it (concentration in mg/mL, volumes in mL).
 * @param {ReturnType<typeof dilution>} result
 * @param {number} [digits=3] decimal places for the stock volume
 * @returns {string}
 */
export function formatDilution(result, digits = 3) {
  if (!result.ok) {
    return result.error === "TARGET_EXCEEDS_STOCK"
      ? "Target concentration cannot exceed stock concentration."
      : "Fill all three fields with positive numbers.";
  }
  return `Take ${result.stockVolume.toFixed(digits)} mL of stock and dilute to ${result.finalVolume} mL → ${result.targetConcentration} mg/mL.`;
}
