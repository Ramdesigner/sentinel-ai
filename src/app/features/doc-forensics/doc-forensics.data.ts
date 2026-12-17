/**
 * Doc Forensics — data not already in shared sentinel.data.ts.
 * Copied verbatim from the original bundle.
 */

/** original: ov — GenAI forgery detections (v10.3). */
export const GENAI_FORGERIES: any[] = [
  {
    id: 'GF-001',
    doc: 'Salary slip — Shri Ram Enterprises',
    module: 'loans',
    entity: 'AFL',
    prob: 96.4,
    tells: [
      'Diffusion-noise fingerprint (no scanner sensor pattern)',
      'Canva Pro export metadata',
      'Character kerning entropy inconsistent with print',
    ],
    verdict: 'AI-GENERATED',
  },
  {
    id: 'GF-002',
    doc: 'Discharge summary — City Care Nashik',
    module: 'insurance',
    entity: 'AHI',
    prob: 91.2,
    tells: [
      'LLM-typical clinical phrasing (perplexity 8.2)',
      'Zero template entropy across 4 claims',
      'Hospital seal AI-upscaled from 72dpi source',
    ],
    verdict: 'AI-GENERATED',
  },
  {
    id: 'GF-003',
    doc: 'Rent agreement — Nagpur LAP borrower',
    module: 'loans',
    entity: 'AHF',
    prob: 88.7,
    tells: [
      'Stamp-paper texture synthetically tiled',
      'Notary signature vector-perfect (no pen pressure variance)',
      'Font raster mismatch with claimed 2019 date',
    ],
    verdict: 'LIKELY SYNTHETIC',
  },
  {
    id: 'GF-004',
    doc: 'Quotation — Apex Building Materials',
    module: 'p2p',
    entity: 'ALI',
    prob: 73.5,
    tells: ['Letterhead logo GAN-artifact halo', 'No print-scan generation loss', 'Created 11 min before submission'],
    verdict: 'SUSPECT',
  },
];
