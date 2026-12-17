/**
 * Warranty module — types, dealer names, case narratives, agent scripts and action packs.
 * The claim register itself is loaded at run time from public/warranty/data.json.
 * Findings are analytical red flags for investigation; they do not by themselves establish fraud.
 */
import { G } from '../../core/palette';

export interface WNode { j: string; d: string; a: number; c: number; s: number; f: number; t: string; x: number; k: number; n: number; fl: number; act: number; st: string; ty: string;
  /** Synthetic: sales manager, service manager (-1 = not assigned), channel partner type and vehicle type, as indexes into WData.people. */
  sm: number; cm: number; cp: number; vt: number }
export interface WCluster { n: number; nch: number; amt: number; case: string | null; lab: string; dealer: string; nimg: number; nfile: number }
export interface WClaim { jc: string; ch: string; reg: string; date: string; iso: string; km: number; amt: number; type: string; cust: string; comp: string }
export interface WEvidence { src: string; n: number; nch: number; jcs: string[]; variants: number; blur: boolean; where: string[] }
export interface WCase {
  n: number; nch: number; amt: number; dealer: string[]; d0: string; d1: string; kmmin: number; kmmax: number; ncust: number;
  nimg: number; nfile: number; states: string[]; claims: WClaim[]; ev: WEvidence[]; files: { name: string; n: number; jcs: string[] }[];
  /** Side-by-side evidence for cases proven by comparing two filings rather than by a shared photograph. */
  cmp?: WCompare;
}
export interface WGaugeSide { jc: string; date: string; hours: number; km: number; volt: number; claim: number; ro: number }
export interface WDocSide { jc: string; date: string; chassis: string; km: number; file: string; diff: number[] }
export type WCompare =
  | { kind: 'gauge'; sides: WGaugeSide[] }
  | { kind: 'doc'; pages: number; common: number; city: string; state: string; workshop: string; sides: WDocSide[] };

/** The headline reuse figure for a case: photographs, or report pages for a document match. */
export function reuseFact(c: WCase): [string, string] {
  if (c.cmp?.kind === 'doc') return [`${c.cmp.common} of ${c.cmp.pages}`, 'report pages identical'];
  if (c.cmp?.kind === 'gauge') return ['1', 'dash photo re-used, edited'];
  return [String(c.nimg), 'photos reused'];
}
export interface WRing {
  cl: number[];
  cust: { name: string; n: number; amt: number; ch: number; cl: number }[];
  csm: { name: string; n: number; amt: number; ch: number; cl: number }[];
  lc: [number, number, number][];
  lm: [number, number, number][];
}
export interface WData {
  G: Record<string, any>;
  people: { ssm: string[]; csm: string[]; cpt: string[]; vty: string[] };
  dealers: { code: string; tag: string; n: number; amt: number; fn: number; famt: number; avg: number; spl: number }[];
  trend: { q: string[]; series: Record<string, number[]>; flagged: number[] };
  nodes: WNode[];
  edges: unknown[];
  clusters: WCluster[];
  cases: Record<string, WCase>;
  rep: { nch: number; n: number; amt: number; list: { ch: string; dealer: string; cust: string; n: number; amt: number; span: number; nofolder: number; claims: { iso: string; date: string; km: number; amt: number; comp: string; jc: string }[] }[] };
  odo: { ch: string; dealer: string; a: string; b: string; da: string; db: string; ka: number; kb: number; days: number; km: number; amt: number }[];
  same: { dealer: string; amt: number; n: number; comp: string }[];
  span: number;
  t0: string;
  typ: { id: string; name: string; n: number; amt: number }[];
  hist: number[];
  histamt: number[];
  cats: string[];
  heat: { n: number; amt: number; fn: number; famt: number }[][];
  catsum: { cat: string; n: number; amt: number; famt: number }[];
  ftypes: [string, number][];
  reuse: [number, number][];
  narex: { jc: string; ch: string; txt: string }[][];
  rings: Record<string, WRing>;
  acts: { name: string; n: number; amt: number; by: Record<string, [number, number]> }[];
  playbook: Record<string, number[]>;
}

/** Registration state → name and region. */
export const STATES: Record<string, { n: string; r: string }> = {
  JK: { n: 'Jammu & Kashmir', r: 'North' }, PB: { n: 'Punjab', r: 'North' }, HP: { n: 'Himachal Pradesh', r: 'North' },
  UK: { n: 'Uttarakhand', r: 'North' }, RJ: { n: 'Rajasthan', r: 'North' }, HR: { n: 'Haryana', r: 'North' },
  DL: { n: 'Delhi', r: 'North' }, UP: { n: 'Uttar Pradesh', r: 'North' }, BR: { n: 'Bihar', r: 'East' },
  SK: { n: 'Sikkim', r: 'North-East' }, AR: { n: 'Arunachal Pradesh', r: 'North-East' },
  GJ: { n: 'Gujarat', r: 'West' }, MP: { n: 'Madhya Pradesh', r: 'West' }, CG: { n: 'Chhattisgarh', r: 'East' },
  JH: { n: 'Jharkhand', r: 'East' }, WB: { n: 'West Bengal', r: 'East' }, AS: { n: 'Assam', r: 'North-East' },
  NL: { n: 'Nagaland', r: 'North-East' }, DD: { n: 'Daman & Diu', r: 'West' }, MH: { n: 'Maharashtra', r: 'West' },
  TS: { n: 'Telangana', r: 'South' }, OD: { n: 'Odisha', r: 'East' }, ML: { n: 'Meghalaya', r: 'North-East' },
  MN: { n: 'Manipur', r: 'North-East' }, GA: { n: 'Goa', r: 'West' }, KA: { n: 'Karnataka', r: 'South' },
  AP: { n: 'Andhra Pradesh', r: 'South' }, TR: { n: 'Tripura', r: 'North-East' }, MZ: { n: 'Mizoram', r: 'North-East' },
  CH: { n: 'Chandigarh', r: 'North' }, DN: { n: 'Dadra & Nagar Haveli', r: 'West' }, AN: { n: 'Andaman & Nicobar', r: 'South' }, LD: { n: 'Lakshadweep', r: 'South' },
  KL: { n: 'Kerala', r: 'South' }, TN: { n: 'Tamil Nadu', r: 'South' }, PY: { n: 'Puducherry', r: 'South' },
};

export const DEALER_NAME: Record<string, string> = {
  DA: 'Dealer 4101', DB: 'Dealer 4102', DC: 'Dealer 4103', DD: 'Dealer 4104',
};
export const DEALER_COLOR: Record<string, string> = { DA: '#e0b000', DB: G.purple, DC: G.teal, DD: G.orange };
export const DEALERS = Object.keys(DEALER_NAME);

export type Level = 'h' | 'm' | 'l' | 'o';
export const LEVEL_NAME: Record<Level, string> = { h: 'High risk', m: 'Medium', l: 'Explained', o: 'Cluster' };
export const LEVEL_COLOR: Record<Level, string> = { h: G.red, m: G.orange, l: G.green, o: '#c9a400' };

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const lakh = (n: number, d = n < 1e5 ? 2 : 1) => '₹' + (n / 1e5).toFixed(d) + ' lakh';
export const num = (n: number) => n.toLocaleString('en-IN');

export interface CaseDef {
  id: string;
  lvl: Level;
  t: string;
  s: string;
  one: (c: WCase) => string;
  steps: (c: WCase) => [string, string][];
  q: string;
  a: string;
  /** Fixed queue score for cases where the evidence itself is proof (an edited or duplicated filing). */
  score?: number;
}

export const CASE_DEFS: CaseDef[] = [
  { id: 'enghours', lvl: 'h', score: 99, t: 'Same dash photo, engine hours edited', s: 'Instrument cluster photo · engine hour meter',
    one: (c) => `Two job cards five weeks apart attach the same instrument-cluster photograph. Engine hours jump from 844.6 to 4,844.6 while the odometer stays at ${num(c.kmmin)} km.`,
    steps: (c) => [
      ['Vision agent', 'The two dash photographs match outside the engine-hour field: same glare, same needle positions, same odometer to the decimal. Only the engine-hour digits differ, with a leading "4" added.'],
      ['Pattern agent', `Engine hours rise by 4,000 in 36 days, which is 111 hours a day, while the odometer does not move from ${num(c.kmmin)} km. A day has 24 hours.`],
      ['Pattern agent', 'The second job card claims ₹1,410 against a repair order of ₹61,280. The claim and the repair order do not reconcile.'],
      ['Adjudicator', 'A re-used photograph with an edited meter reading is tampering, not a data-entry error. Classified high risk.']],
    q: 'A replaced instrument cluster would reset or change the readings. It would not leave the odometer identical to the decimal five weeks later.',
    a: 'Call for the vehicle and read the cluster in person. Pull the ECU engine-hour log and check the second repair order line by line.' },
  { id: 'cirdup', lvl: 'h', score: 98, t: 'One investigation report, two vehicles', s: 'Gearbox noisy · complaint investigation report',
    one: () => 'Two gearbox claims three months apart file the same complaint investigation report. 5 of its 6 pages are identical; only the job card, chassis and one attached page change.',
    steps: (c) => [
      ['Document agent', 'Page-by-page comparison of the two reports: 5 of 6 pages are identical (83%), including the complaint, the vehicle history and all nine physical observations, word for word.'],
      ['Document agent', 'Only the vehicle particulars (job card, chassis, odometer, date) and the attached sixth page differ.'],
      ['Pattern agent', `Both vehicles are registered in Assam and were repaired at one workshop, ${num(c.kmmin)} and ${num(c.kmmax)} km on the odometer, three months apart.`],
      ['Adjudicator', `Two gearbox strip-downs cannot score every shaft, bearing and synchro cone identically. ${lakh(c.amt)} at risk. Classified high risk.`]],
    q: 'A workshop may reuse a report template. The observations from each strip-down would still differ: which gears scored, which bearings pitted.',
    a: 'Ask the dealer for both failed gearboxes or their part-return records, and compare the parts invoices for the two overhauls.' },
  { id: 'heoc', lvl: 'h', t: 'One engine teardown, eight trucks', s: 'Engine overheating / H.E.O.C.',
    one: (c) => `The same strip-down photographs support ${c.n} engine claims on ${c.nch} different chassis over two years.`,
    steps: (c) => [
      ['Vision agent', `${c.nimg} photographs recur across the claim reports. Individual images (cylinder liner, oil cooler housing, push rods, piston rings) appear in up to ${c.ev[0].n} claims each.`],
      ['Pattern agent', `The claims run from ${c.d0} to ${c.d1}. Odometers range from ${num(c.kmmin)} to ${num(c.kmmax)} km, so these cannot be one vehicle at one visit.`],
      ['Pattern agent', 'Two claims one month apart are approved at an identical ₹1,90,471 for two vehicles of the same customer.'],
      ['Adjudicator', `Each claim averages ${lakh(c.amt / c.n, 2)}. A physical failure on eight engines cannot produce the same photograph. Classified high risk.`]],
    q: 'A stock reference image inside a report template would recur harmlessly. These are workshop-floor photographs of dismantled parts, which a template would not contain.',
    a: 'Hold further engine claims from this dealer pending review. Call for failed-part return records and parts consumption for all eight job cards.' },
  { id: 'blowby', lvl: 'h', t: 'Engine blow-by on repeat', s: 'Engine blow-by and high oil consumption',
    one: (c) => `${c.n} engine overhaul claims on ${c.nch} chassis reuse one set of crankshaft, block and piston photographs.`,
    steps: (c) => [
      ['Vision agent', `${c.nimg} photographs are shared. The crankshaft image appears in ${c.ev[0].n} claims in ${c.ev[0].variants} re-saved versions, so matching by file name or file hash alone would miss it.`],
      ['Pattern agent', 'Four overhauls are dated 11 March 2024 and three are dated 5 February 2024. Ten of the claims fall between ₹92,007 and ₹94,046.'],
      ['Document agent', 'All claims sit with two customers. One customer name is entered in several spellings across the register, which splits its history.'],
      ['Adjudicator', 'Same complaint text, same photographs, near-identical value, clustered dates. Classified high risk.']],
    q: 'A fleet operator can suffer a genuine batch failure. Each engine would still have its own teardown photographs and its own measurements.',
    a: 'Reconcile each claim to engine serial numbers and machine-shop bills. Interview the two customers on which vehicles were actually off the road.' },
  { id: 'noise', lvl: 'h', t: 'Six cylinder bores, four vehicles', s: 'Engine noise',
    one: (c) => `Numbered photographs of one engine's six bores appear in claims on ${c.nch} chassis registered in four different states.`,
    steps: (c) => [
      ['Vision agent', `${c.nimg} photographs are byte-identical across all four reports, including the bores hand-labelled 1 to 6 and piston number 6.`],
      ['Pattern agent', `Registrations are from ${c.states.join(', ')}. Odometers range from ${num(c.kmmin)} to ${num(c.kmmax)} km.`],
      ['Document agent', 'The investigation text names the same root cause in the same words: a clogged piston cooling nozzle at the fourth bore.'],
      ['Adjudicator', `Four claims, ${lakh(c.amt)} in total, booked under three different warranty types. Classified high risk.`]],
    q: 'None identified. Hand-numbered paper tags in identical positions cannot recur on four engines.',
    a: 'Prioritise for recovery review. At close to ₹1.9 lakh a claim, these are among the largest in the population.' },
  { id: 'diff', lvl: 'h', t: 'Differential parts on rotation', s: 'Differential noisy / axle shaft broken',
    one: (c) => `${c.n} rear-axle claims on ${c.nch} chassis in nine weeks draw on a shared pool of ${c.nimg} part photographs.`,
    steps: (c) => [
      ['Vision agent', 'Thrust washers, a sheared spline and hub photographs each appear in three or four of the claims.'],
      ['Pattern agent', `All ${c.n} claims fall between ${c.d0} and ${c.d1}. Odometers span ${num(c.kmmin)} to ${num(c.kmmax)} km and every claim has a different customer.`],
      ['Adjudicator', 'Eight unrelated customers cannot present the same broken component. Classified high risk.']],
    q: 'A genuine spike in axle failures from one supplier lot is possible. The photographs would still differ vehicle to vehicle.',
    a: 'Match claimed part numbers to failed-part returns. Check whether the same aggregates were billed more than once.' },
  { id: 'onephoto', lvl: 'h', t: 'One photograph, seventeen claims', s: 'DEF quality sensor and fuel gauge sender',
    one: (c) => `Two photographs carry ${c.n} low-value claims on ${c.nch} vehicles, each small enough to pass unnoticed.`,
    steps: (c) => [
      ['Vision agent', `One sensor photograph is attached to ${c.ev[0].n} claims. The file is byte-identical every time, and one copy's file name still carries a registration number.`],
      ['Vision agent', `One fuel-gauge sender photograph is attached to ${c.ev[1].n} further claims on ${c.ev[1].nch} vehicles.`],
      ['Document agent', 'The investigation text repeats one diagnostic code word for word. Three sensor claims are approved at exactly ₹5,427.'],
      ['Adjudicator', `Individually ₹4,800 to ₹8,400. Together ${lakh(c.amt, 2)} from one dealer in eight months. Classified high risk for a low-value, high-frequency pattern.`]],
    q: 'A dealer may attach a catalogue picture of the part instead of the failed part. That is a documentation breach in itself, since no claim then carries proof of failure.',
    a: 'Sample-verify the returned sensors. Tighten the rule that every claim needs a photograph showing the chassis or part serial.' },
  { id: 'tyre', lvl: 'm', t: 'One tyre report, thirteen trucks', s: 'Tyre wear pro-rata claims',
    one: (c) => `A single tyre investigation report and its photographs support ${c.n} claims on ${c.nch} vehicles.`,
    steps: (c) => [
      ['Document agent', `The same report file is byte-identical in ${c.files[0]?.n ?? 6} job cards. It covers a batch of vehicles and gives one cause for all of them: incorrect hub play.`],
      ['Vision agent', `Tyre photographs recur in up to ${c.ev[0].n} claims. They do not identify which vehicle each tyre came from.`],
      ['Pattern agent', `Claims state tread worn from 18 mm to 0.3 mm on vehicles with odometers as low as ${num(c.kmmin)} km.`],
      ['Adjudicator', 'A batch report is acceptable in principle. Without per-vehicle proof the claims cannot be told apart. Classified medium risk pending evidence.']],
    q: 'A fleet campaign handled in one visit can legitimately share one covering report. Each tyre still needs its own serial number and tread-depth photograph.',
    a: 'Request tyre serial numbers against the pro-rata sheet. Challenge the tread loss claimed at under 5,000 km.' },
  { id: 'bill', lvl: 'h', t: 'One vendor bill, two vehicles', s: 'Outside repair bills',
    one: () => 'Two pairs of claims each rely on a single outside-repair bill and one set of photographs for two different vehicles.',
    steps: (c) => [
      ['Vision agent', 'The same vendor bill image is attached to two body-structure claims of ₹24,000 each, dated on consecutive days, along with identical photographs.'],
      ['Vision agent', 'A second handwritten bill is attached to two tail-gate claims of ₹8,000 each, both dated the same day.'],
      ['Adjudicator', `One bill can reimburse one job. Four claims, ${inr(c.amt)}. Classified high risk.`]],
    q: 'A vendor could issue one bill for work on two vehicles. The bill would then be claimed once, and not at full value on each vehicle.',
    a: 'Obtain the vendor ledger and confirm how many jobs were actually billed and paid.' },
  { id: 'goodwill', lvl: 'l', t: 'Two goodwill claims, one report', s: 'Explained and closed by the agents',
    one: () => 'Two goodwill claims of ₹2.21 lakh each share a report and photographs. The agents found the explanation in the folder.',
    steps: (c) => [
      ['Vision agent', `${c.nimg} photographs and the investigation report are common to both claims.`],
      ['Document agent', 'An approval mail in both folders sanctions ₹4.42 lakh of commercial goodwill for two vehicles on a cost-sharing basis.'],
      ['Adjudicator', 'The two claims add up exactly to the approved amount. The sharing is consistent with one approval covering two vehicles. Closed as explained.']],
    q: 'Not applicable. This cluster shows the agents separating a documented exception from unexplained reuse.',
    a: 'No action on the reuse. Note for file: the approval pre-dates the claims by about eleven months and one photo set serves two engines.' },
];

export type AgentId = 'intake' | 'vision' | 'document' | 'pattern' | 'network' | 'adjudicator';
export const AGENT_ORDER: AgentId[] = ['intake', 'vision', 'document', 'pattern', 'network', 'adjudicator'];

export interface WAgent { id: AgentId; icon: string; name: string; does: string; dep: AgentId[]; result: string; log: string[] }

export function buildAgents(D: WData): WAgent[] {
  const g = D.G, C = D.cases;
  const open = CASE_DEFS.filter((c) => c.lvl !== 'l');
  const openAmt = open.reduce((s, c) => s + C[c.id].amt, 0);
  return [
    { id: 'intake', icon: 'folder_open', name: 'Intake agent', does: 'Opens every folder, unpacks reports and e-mails', dep: [],
      result: `${g['files']} files · ${g['objects']} objects`,
      log: [`mounting claim register · ${g['claims']} rows · ${g['dealers']} dealers`, `matching job cards to folders · ${g['folders']} of ${g['claims']} found`,
        `${g['nofolder']} claims have no supporting folder`, `unpacking e-mail attachments · ${g['objects'] - g['files']} nested objects`, `intake complete · ${g['objects']} objects indexed`] },
    { id: 'vision', icon: 'image_search', name: 'Vision agent', does: 'Fingerprints every image, matches re-saved copies', dep: ['intake'],
      result: `${g['strict']} claims share photos`,
      log: [`extracting images from PPT, PDF, Word, Excel, mail · ${num(g['images'])}`, `building perceptual fingerprints · ${num(g['uniq'])} unique`,
        'discarding logos, templates and screen grabs', `match · one sensor photo in ${C['onephoto'].ev[0].n} claims on ${C['onephoto'].ev[0].nch} vehicles`,
        `match · engine teardown set across ${C['heoc'].nch} chassis`, `vision complete · ${g['strict']} claims flagged · ${lakh(g['strictAmt'])}`] },
    { id: 'document', icon: 'description', name: 'Document agent', does: 'Compares reports, invoices and narrative text', dep: ['intake'],
      result: `${g['dupFiles']} identical files · ${g['narClaims']} cloned texts`,
      log: ['hashing reports, invoices and spreadsheets', `${g['dupFiles']} byte-identical documents reused across job cards`,
        `reading investigation text for ${g['claims']} claims`, `${g['narClaims']} claims in ${g['narGroups']} groups share cloned text`, 'document complete'] },
    { id: 'pattern', icon: 'query_stats', name: 'Pattern agent', does: 'Tests the register for repeats and impossibilities', dep: ['intake'],
      result: `${D.rep.nch} repeat vehicles · ${D.odo.length} odometer conflicts`,
      log: [`grouping claims by chassis · ${g['chassis']} vehicles`, `${D.rep.nch} vehicles returned for ${D.rep.n} claims · ${lakh(D.rep.amt)}`,
        `${D.odo.length} odometer conflicts · one truck moved 40 km between two ₹1.6 lakh claims`, `${D.same.length} amounts recur across different vehicles`, 'pattern complete'] },
    { id: 'network', icon: 'hub', name: 'Network agent', does: 'Links job cards and tests for collusion between dealers', dep: ['vision', 'document'],
      result: `${g['clusters']} clusters · 0 cross-dealer links`,
      log: [`building graph · ${g['claims']} job cards`, `adding links from shared photographs and documents · ${D.edges.length}`,
        `${g['clusters']} clusters found · ${g['linked']} job cards linked`, '0 links between dealers · every cluster sits inside one dealership', 'network complete'] },
    { id: 'adjudicator', icon: 'balance', name: 'Adjudicator agent', does: 'Weighs explanations, opens cases, groups actions', dep: ['network', 'pattern'],
      result: `${open.length} case files · 4 action groups`,
      log: [`scoring ${g['claims']} claims on ${D.typ.length} red flags`, 'goodwill pair explained by approval mail · closed',
        `tyre batch report · per-vehicle proof missing · medium`, `${open.length} case files opened · ${lakh(openAmt)}`, `adjudication complete · ${D.hist[0]} claims need no action`] },
  ];
}

export const ACTION_NAMES = ['Investigate for recovery', 'Call for vehicle evidence', 'Verify on the vehicle', 'Desk review', 'Request documents', 'Close as explained', 'No action'];
export const ACTION_COLORS = [G.red, G.orange, '#c9a400', G.teal, G.grey, G.green, '#6b6b78'];

export const ACTION_PACKS = [
  { i: 0, d: 'High-risk case files. The same photographs or bills support claims on different vehicles.',
    steps: ['Hold open claims and issue a show-cause notice to the dealer', 'Call for failed parts, parts consumption and vendor ledgers', 'Raise debit where the dealer cannot evidence the repair'] },
  { i: 1, d: 'Photo reuse outside the high-risk files, and the tyre batch report.',
    steps: ['Ask the dealer for vehicle-specific photographs and part serial numbers', 'Set a fixed response window', 'Debit claims where evidence is not produced'] },
  { i: 2, d: 'Repeat repairs on one chassis and odometer readings that conflict.',
    steps: ['Technical audit of the repeat repair on the vehicle', 'Check odometer against service history', 'Escalate where the first repair was not effective or not done'] },
  { i: 3, d: 'Cloned text, identical amounts or shared documents, with no photo reuse.',
    steps: ['Reviewer compares the paired claims side by side', 'Close with a note, or move to the evidence group'] },
];

export const NETWORK_TESTS = [
  'Photographs shared between dealers', 'Identical reports or invoices', 'Customers claiming at two dealers',
  'Same chassis claimed at two dealers', 'Investigation text cloned across dealers', 'Identical approved amounts across dealers',
];

/** Warranty as a Triage module (it is not one of the four core modules in core/palette). */
export const WARRANTY_MODULE = {
  id: 'warranty', name: 'Warranty Claims', short: 'Warranty', icon: 'car_repair', color: '#e0b000',
  rules: 7, eType: 'Dealer', tLabel: 'Dealer Warranty Claim Triage',
};

/** Risk score shown in the Triage queue: level first, then value at stake. */
export function warrantyScore(lvl: Level, amt: number): number {
  if (lvl === 'h') return Math.min(97, 82 + Math.round(Math.sqrt(amt / 1e5) * 4));
  if (lvl === 'm') return 64;
  return 18;
}

/** The warranty case files as Triage queue items, riskiest first. */
export function warrantyTriageItems(D: WData) {
  return CASE_DEFS.map((def) => {
    const c = D.cases[def.id];
    let run = 0;
    return {
      id: 'WAR-' + def.id.toUpperCase(), caseKey: def.id, module: 'warranty', lvl: def.lvl,
      subject: def.t, subjectId: c.dealer.map((d) => 'Dealer ' + d).join(', '), subjectType: 'Dealer',
      entity: 'CV Manufacturer', entityName: 'Commercial Vehicle Manufacturer', category: def.s,
      riskScore: def.score ?? warrantyScore(def.lvl, c.amt), monetaryImpact: `${lakh(c.amt)} · ${c.n} claims`,
      trajectory: c.claims.map((r) => (run += r.amt)),
    };
  }).sort((a, b) => b.riskScore - a.riskScore).map((x, i) => ({ ...x, rank: i + 1 }));
}
