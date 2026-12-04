import test from "node:test";
import assert from "node:assert/strict";
import {
  RESIDUE_MASS_DA,
  WATER_MASS_DA,
  normalizeSequence,
  molecularWeightFromSequence,
  formatMolecularWeight,
  dilution,
  formatDilution,
} from "../src/index.js";

// Expected values below were summed by hand from published average residue masses, independently of the code,
// so an accidental edit to the table makes these tests fail.

test("the residue table has the 20 standard amino acids and leucine/isoleucine share a mass", () => {
  assert.deepEqual(Object.keys(RESIDUE_MASS_DA).sort(), "ACDEFGHIKLMNPQRSTVWY".split(""));
  assert.equal(RESIDUE_MASS_DA.I, RESIDUE_MASS_DA.L);
  assert.equal(WATER_MASS_DA, 18.015);
  assert.ok(Object.isFrozen(RESIDUE_MASS_DA));
});

test("molecular weight sums residue masses plus one water (GHK = 340.3821 Da)", () => {
  const r = molecularWeightFromSequence("GHK");
  assert.equal(r.ok, true);
  assert.ok(Math.abs(r.molecularWeightDa - 340.3821) < 1e-9);
  assert.equal(formatMolecularWeight(r), "GHK: average molecular weight ≈ 340.38 Da (average masses, free acid/free base basis; verify on COA).");
});

test("molecular weight matches hand-summed values for a single residue and an 11-mer", () => {
  assert.ok(Math.abs(molecularWeightFromSequence("A").molecularWeightDa - 89.0938) < 1e-9);
  assert.ok(Math.abs(molecularWeightFromSequence("W").molecularWeightDa - 204.2282) < 1e-9);
  assert.ok(Math.abs(molecularWeightFromSequence("RPKPQQFFGLM").molecularWeightDa - 1348.6285) < 1e-9);
});

test("input cleaning uppercases and drops spaces, hyphens and digits", () => {
  assert.equal(normalizeSequence(" g-h k "), "GHK");
  assert.equal(normalizeSequence("rpkpqqffglm\n1"), "RPKPQQFFGLM");
  assert.equal(normalizeSequence(undefined), "");
  assert.equal(molecularWeightFromSequence(" ghk ").sequence, "GHK");
});

test("letters outside the 20 standard codes are reported, not silently dropped", () => {
  const r = molecularWeightFromSequence("GHX");
  assert.deepEqual(r, { ok: false, error: "UNKNOWN_RESIDUES", sequence: "GHX", unknownResidues: ["X"] });
  assert.deepEqual(molecularWeightFromSequence("ABZJOU").unknownResidues, ["B", "Z", "J", "O", "U"]);
  assert.equal(formatMolecularWeight(r), "Unknown residue(s): X — use standard one-letter codes only.");
});

test("an empty sequence is its own error", () => {
  const r = molecularWeightFromSequence("  ");
  assert.deepEqual(r, { ok: false, error: "EMPTY_SEQUENCE" });
  assert.equal(formatMolecularWeight(r), "Enter a sequence first.");
});

test("dilution solves V1 = C2·V2 / C1 and accepts numeric strings", () => {
  assert.deepEqual(dilution({ stockConcentration: 10, targetConcentration: 2, finalVolume: 5 }), {
    ok: true, stockVolume: 1, finalVolume: 5, stockConcentration: 10, targetConcentration: 2,
  });
  assert.equal(dilution({ stockConcentration: "20", targetConcentration: 5, finalVolume: "10" }).stockVolume, 2.5);
  assert.equal(dilution({ stockConcentration: 5, targetConcentration: 5, finalVolume: 3 }).stockVolume, 3);
  assert.equal(formatDilution(dilution({ stockConcentration: 10, targetConcentration: 2, finalVolume: 5 })), "Take 1.000 mL of stock and dilute to 5 mL → 2 mg/mL.");
});

test("dilution rejects non-positive, non-finite and missing inputs", () => {
  const bad = { ok: false, error: "NON_POSITIVE_INPUTS" };
  assert.deepEqual(dilution({ stockConcentration: 0, targetConcentration: 1, finalVolume: 1 }), bad);
  assert.deepEqual(dilution({ stockConcentration: -1, targetConcentration: 1, finalVolume: 1 }), bad);
  assert.deepEqual(dilution({ stockConcentration: NaN, targetConcentration: 1, finalVolume: 1 }), bad);
  assert.deepEqual(dilution({ stockConcentration: Infinity, targetConcentration: 1, finalVolume: 1 }), bad);
  assert.deepEqual(dilution({ stockConcentration: 10, targetConcentration: "", finalVolume: 1 }), bad);
  assert.deepEqual(dilution({ stockConcentration: 10, targetConcentration: 1 }), bad);
  assert.equal(formatDilution(bad), "Fill all three fields with positive numbers.");
});

test("a target concentration above the stock is rejected", () => {
  const r = dilution({ stockConcentration: 1, targetConcentration: 2, finalVolume: 1 });
  assert.deepEqual(r, { ok: false, error: "TARGET_EXCEEDS_STOCK" });
  assert.equal(formatDilution(r), "Target concentration cannot exceed stock concentration.");
});
