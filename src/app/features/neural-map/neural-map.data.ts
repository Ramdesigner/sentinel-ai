// Neural Integration Map data — copied verbatim from the original bundle
// (reference/bundle.pretty.js: `Ct` categories at 17037, `it` modules at 17049).
// Neon colours replaced with Google colours: `c` = standard tone (light surfaces),
// `glow` = the Google dark-theme tone used on the cortex canvas.
import { G } from '../../core/palette';

export interface NeuralCategory {
  c: string;
  glow: string;
  label: string;
  icon: string;
}

/** original: Ct */
export const CATEGORIES: Record<string, NeuralCategory> = {
  registry: { c: G.teal, glow: '#78d9ec', label: 'Government Registry', icon: 'account_balance' },
  bureau: { c: G.purple, glow: '#c58af9', label: 'Credit / Insurance Bureau', icon: 'credit_score' },
  identity: { c: G.blue, glow: '#8ab4f8', label: 'Identity & KYC', icon: 'badge' },
  payment: { c: G.green, glow: '#81c995', label: 'Banking & Payment', icon: 'payments' },
  sanctions: { c: G.red, glow: '#f28b82', label: 'Sanctions & PEP', icon: 'gpp_bad' },
  media: { c: G.orange, glow: '#fcad70', label: 'Adverse Media & Litigation', icon: 'newspaper' },
  geo: { c: G.yellow, glow: '#fdd663', label: 'Geo & Mapping', icon: 'location_on' },
  health: { c: G.pink, glow: '#ff8bcb', label: 'Medical & Health', icon: 'local_hospital' },
  comms: { c: G.indigo, glow: '#a8b4f0', label: 'Communications', icon: 'forum' },
  market: { c: G.amber, glow: '#ffbb5c', label: 'Market & Pricing', icon: 'trending_up' },
};

export interface NeuralApi {
  n: string;
  cat: string;
  d: string;
}
export interface NeuralModule {
  name: string;
  icon: string; // Material Symbols name (original used unicode glyphs)
  color: string;
  glow: string;
  summary: string;
  apis: NeuralApi[];
}

/** original: it */
export const NEURAL_MODULES: Record<string, NeuralModule> = {
  p2p: {
    name: 'P2P · Procure-to-Pay',
    icon: 'inventory_2',
    color: G.blue,
    glow: '#8ab4f8',
    summary: 'Vendor · PO · Invoice integrity',
    apis: [
      { n: 'MCA21', cat: 'registry', d: 'CIN existence, directors, NCLT/SFIO' },
      { n: 'GSTN Portal', cat: 'registry', d: 'GSTIN active, filings, cancellation' },
      { n: 'GST e-Invoice / IRP', cat: 'registry', d: 'IRN validation, QR signature, locked invoice value' },
      { n: 'IBBI', cat: 'registry', d: 'Insolvency & defaulter records' },
      { n: 'CIBIL Commercial', cat: 'bureau', d: 'Vendor credit history, defaults' },
      { n: 'PAN (NSDL/UTI)', cat: 'identity', d: 'PAN format + name match' },
      { n: 'NPCI Penny-Drop', cat: 'payment', d: 'Bank account ownership' },
      { n: 'Google Places/Maps', cat: 'geo', d: 'Address verify, satellite imagery' },
      { n: 'OFAC/UN/EU Sanctions', cat: 'sanctions', d: 'Sanctions screening' },
      { n: 'Director Network', cat: 'registry', d: 'Shell entity detection' },
      { n: 'LexisNexis / Refinitiv', cat: 'media', d: 'Adverse media, litigation' },
      { n: 'eCourts', cat: 'media', d: 'Active litigation' },
      { n: 'Commodity Exch', cat: 'market', d: 'Price variance vs market' },
      { n: 'Graph API', cat: 'comms', d: 'Email / calendar / OneDrive' },
    ],
  },
  tne: {
    name: 'T&E · Travel & Expense',
    icon: 'flight_takeoff',
    color: G.purple,
    glow: '#c58af9',
    summary: 'Employee claim · receipt · reimbursement',
    apis: [
      { n: 'GSTN QR Decoder', cat: 'registry', d: 'Restaurant/hotel bill authenticity' },
      { n: 'GSTIN Merchant', cat: 'registry', d: 'Vendor on bill is real' },
      { n: 'Visa/Mastercard', cat: 'payment', d: 'Transaction actually occurred' },
      { n: 'Amadeus / Sabre GDS', cat: 'market', d: 'Boarding pass / PNR verify' },
      { n: 'Hotel Chain APIs', cat: 'market', d: 'Stay verification' },
      { n: 'Uber / Ola', cat: 'market', d: 'Ride existence + amount' },
      { n: 'Google Places', cat: 'geo', d: 'Merchant existence + geo' },
      { n: 'RBI / OANDA FX', cat: 'market', d: 'FX rates for overseas claims' },
      { n: 'IT Dept TDS/GST', cat: 'registry', d: 'Input credit cross-check' },
      { n: 'Graph API', cat: 'comms', d: 'Was employee at claimed location?' },
      { n: 'Adverse Media', cat: 'media', d: 'Employee external red flags' },
    ],
  },
  loans: {
    name: 'Loans · Lending & Credit',
    icon: 'account_balance',
    color: G.orange,
    glow: '#fcad70',
    summary: 'Borrower · income · employer · collateral',
    apis: [
      { n: 'UIDAI eKYC', cat: 'identity', d: 'Aadhaar identity verify' },
      { n: 'PAN / NSDL', cat: 'identity', d: 'PAN + name match' },
      { n: 'CIBIL', cat: 'bureau', d: 'Credit bureau score + history' },
      { n: 'Experian', cat: 'bureau', d: 'Credit bureau (RBI-licensed)' },
      { n: 'CRIF Highmark', cat: 'bureau', d: 'Credit bureau (RBI-licensed)' },
      { n: 'Equifax', cat: 'bureau', d: 'Credit bureau (RBI-licensed)' },
      { n: 'EPFO', cat: 'registry', d: 'UAN, employment, contributions' },
      { n: 'MCA21', cat: 'registry', d: 'Employer company existence' },
      { n: 'GSTN', cat: 'registry', d: 'Employer GSTIN active' },
      { n: 'IT Dept 26AS/AIS', cat: 'registry', d: 'Tax statement cross-ref' },
      { n: 'Account Aggregator', cat: 'payment', d: 'Bank statement authenticity' },
      { n: 'NSDL/CDSL', cat: 'payment', d: 'Demat holdings verify' },
      { n: 'Land Records', cat: 'registry', d: 'Title deed verify' },
      { n: 'VAHAN', cat: 'registry', d: 'Vehicle ownership (auto)' },
      { n: 'Google Maps', cat: 'geo', d: 'Address + employer geo' },
      { n: 'OFAC / PEP', cat: 'sanctions', d: 'Sanctions + PEP screening' },
    ],
  },
  claims: {
    name: 'Claims · Insurance',
    icon: 'health_and_safety',
    color: G.green,
    glow: '#81c995',
    summary: 'Policyholder · hospital · claim integrity',
    apis: [
      { n: 'IIB', cat: 'bureau', d: 'Prior claims across all insurers' },
      { n: 'NHA / ABDM', cat: 'health', d: 'Digital health record verify' },
      { n: 'Hospital Empanelment', cat: 'health', d: 'Hospital authenticity + grade' },
      { n: 'MCI / NMC', cat: 'health', d: 'Doctor registration + active' },
      { n: 'eHospital / HIS', cat: 'health', d: 'IPD admission verify' },
      { n: 'Pharma Databases', cat: 'health', d: 'Medicine authenticity' },
      { n: 'Path Lab APIs', cat: 'health', d: 'Test report verify' },
      { n: 'Police FIR Registry', cat: 'registry', d: 'Accident/death verify' },
      { n: 'Civil Registration', cat: 'registry', d: 'Birth/death certificate' },
      { n: 'VAHAN', cat: 'registry', d: 'Vehicle damage claim (motor)' },
      { n: 'IMD Weather', cat: 'geo', d: 'Natural-event claim verify' },
      { n: 'Google Places', cat: 'geo', d: 'Hospital location verify' },
      { n: 'PAN / Aadhaar', cat: 'identity', d: 'Beneficiary identity' },
      { n: 'Bank Verify', cat: 'payment', d: 'Payout account authenticity' },
      { n: 'Media Signals', cat: 'media', d: 'Public-domain fraud signals' },
    ],
  },
};
