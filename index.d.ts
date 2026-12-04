/** Average residue masses (Da) of the 20 standard amino acids — chemical constants. */
export declare const RESIDUE_MASS_DA: Readonly<Record<string, number>>;

/** Average mass of one water molecule (Da), added once for an unmodified linear chain. */
export declare const WATER_MASS_DA: number;

/** Uppercases the input and drops everything that is not an A–Z letter. */
export declare function normalizeSequence(input: string): string;

export declare type MolecularWeightResult =
  | { ok: true; sequence: string; molecularWeightDa: number }
  | { ok: false; error: "EMPTY_SEQUENCE" }
  | { ok: false; error: "UNKNOWN_RESIDUES"; sequence: string; unknownResidues: string[] };

/** Estimates the average molecular weight of an unmodified linear peptide from its one-letter sequence. */
export declare function molecularWeightFromSequence(input: string): MolecularWeightResult;

export declare type DilutionInput = {
  stockConcentration: number | string;
  targetConcentration: number | string;
  finalVolume: number | string;
};

export declare type DilutionResult =
  | {
      ok: true;
      stockVolume: number;
      finalVolume: number;
      stockConcentration: number;
      targetConcentration: number;
    }
  | { ok: false; error: "NON_POSITIVE_INPUTS" | "TARGET_EXCEEDS_STOCK" };

/** Solves C1V1 = C2V2 for the volume of stock needed: V1 = (C2 × V2) / C1. */
export declare function dilution(input: DilutionInput): DilutionResult;

/** Renders a molecular-weight result the way the online calculator shows it. */
export declare function formatMolecularWeight(result: MolecularWeightResult, digits?: number): string;

/** Renders a dilution result the way the online calculator shows it (mg/mL and mL). */
export declare function formatDilution(result: DilutionResult, digits?: number): string;
