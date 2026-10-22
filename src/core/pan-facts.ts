import { formatSolar, readTime } from './calendar.js';
import { branchElements, mod, stemElements, stemLodgings } from './correspondences.js';
import { isBranchXunVoid, seasonalPeriod, seasonalState, sexagenaryDayIndex } from './facts.js';
import { xunHead } from './pan.js';

export type PanData = Readonly<Record<string, unknown>>;
type Stage = 'initial' | 'middle' | 'final';
type Evidence = unknown[] | Record<string, unknown>;

const generalElements = [2, 1, 1, 0, 2, 0, 2, 3, 2, 4, 3, 4];
const seasonalElements = [[4, 0], [2, 3], [0, 1], [0, 1], [2, 3], [1, 2], [1, 2], [2, 3], [3, 4], [3, 4], [2, 3], [4, 0]];
const fourLiTerms: Readonly<Record<number, readonly [string, string]>> = {
  3: ['lichun', '立春'], 9: ['lixia', '立夏'], 15: ['liqiu', '立秋'], 21: ['lidong', '立冬'],
};
const fenZhiTerms: Readonly<Record<number, readonly [string, string]>> = {
  6: ['chunfen', '春分'], 12: ['xiazhi', '夏至'], 18: ['qiufen', '秋分'], 0: ['dongzhi', '冬至'],
};
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const object = (value: unknown) => isObject(value) ? value : {};
const int = (value: unknown): number | null => typeof value === 'number' && Number.isInteger(value) ? value : null;

/** Read Public facts from a calculated chart or a partially recorded chart. */
export class PanFacts {
  constructor(private readonly pan: PanData) {}

  get(key: string): unknown { return Object.hasOwn(this.pan, key) ? this.pan[key] ?? null : null; }

  people(): unknown[] {
    const people = object(this.get('context')).people;
    return Array.isArray(people) ? [...people] : [];
  }

  personByRole(role: string) {
    return this.people().find(person => object(person).role === role) ?? null;
  }

  calculationTrace() { return object(this.get('calculationTrace')); }
  hasPlatePattern(pattern: string) {
    const values = this.calculationTrace().plate_patterns;
    return Array.isArray(values) && values.includes(pattern);
  }
  hasLessonPattern(pattern: string) {
    const values = this.calculationTrace().lesson_patterns;
    return Array.isArray(values) && values.includes(pattern);
  }
  chuchuanMethod() { return this.sanchuanMethod('initial'); }
  sanchuanMethod(stage: Stage): string | null {
    const trace = object(this.calculationTrace()[stage + '_transmission']);
    return trace.recorded === true && typeof trace.method === 'string' ? trace.method : null;
  }
  chuchuanEvidence(): Evidence {
    const value = object(this.calculationTrace().initial_transmission).evidence;
    return Array.isArray(value) || isObject(value) ? value : [];
  }

  stemElement(stem: number) { return stemElements[stem] ?? null; }
  branchElement(branch: number) { return branchElements[branch] ?? null; }
  generalElement(general: number) { return generalElements[general] ?? null; }
  stemLodgingBranch(stem: number) { return stemLodgings[stem] ?? null; }
  isDayWealthBranch(branch: number) {
    const stem = int(this.get('rigan'));
    const element = stem === null ? null : this.stemElement(stem);
    return element !== null && this.branchElement(branch) === mod(element + 2, 5);
  }

  private time() {
    const value = this.get('calculationTime');
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)) return null;
    try { return readTime(value); } catch { return null; }
  }
  seasonalPeriod() {
    const time = this.time();
    return time ? seasonalPeriod(time.text) : null;
  }
  wangXiangElements() {
    const period = this.seasonalPeriod();
    if (period) return { wang: period.wang, xiang: period.xiang };
    const month = int(this.get('yuezhi'));
    const row = month === null ? undefined : seasonalElements[month];
    return row ? { wang: row[0], xiang: row[1] } : null;
  }
  private strength(element: number | null) {
    const season = this.wangXiangElements();
    return !season || element === null ? null : element === season.wang ? '旺' : element === season.xiang ? '相' : null;
  }
  stemSeasonalStrength(stem: number) { return this.strength(this.stemElement(stem)); }
  branchSeasonalStrength(branch: number) { return this.strength(this.branchElement(branch)); }
  isStemWangOrXiang(stem: number) { return this.stemSeasonalStrength(stem) !== null; }
  isBranchWangOrXiang(branch: number) { return this.branchSeasonalStrength(branch) !== null; }
  stemSeasonalState(stem: number) {
    const time = this.time();
    return time ? seasonalState(time.text, 'stem', stem) : null;
  }
  branchSeasonalState(branch: number) {
    const time = this.time();
    return time ? seasonalState(time.text, 'branch', branch) : null;
  }

  private matchingTermDay(terms: Readonly<Record<number, readonly [string, string]>>) {
    const time = this.time();
    if (!time) return null;
    const date = time.text.slice(0, 10);
    const term = time.solar.getTerm();
    for (const candidate of [term, term.next(1)]) {
      const meta = terms[candidate.getIndex()];
      if (!meta) continue;
      const term_time = formatSolar(candidate.getJulianDay().getSolarTime());
      if (term_time.slice(0, 10) === date) return { key: meta[0], name: meta[1], term_time, date };
    }
    return null;
  }
  fourLiDay() { return this.matchingTermDay(fourLiTerms); }
  fenZhiDay() { return this.matchingTermDay(fenZhiTerms); }
  private lunarDay() { return this.time()?.solar.getSolarDay().getLunarDay(); }
  lunarDayNumber() { return this.lunarDay()?.getDay() ?? null; }
  lunarMonthDayCount() { return this.lunarDay()?.getLunarMonth().getDayCount() ?? null; }

  private generals() {
    const value = this.get('tianjiang');
    return Array.isArray(value) ? value : [];
  }
  heavenBranchGroundPosition(branch: number) {
    const heaven = this.get('tianpan');
    const position = Array.isArray(heaven) ? heaven.indexOf(branch) : -1;
    return position < 0 ? null : position;
  }
  generalAtGroundPosition(ground: number) { return int(this.generals()[ground]); }
  generalRidingBranch(branch: number) {
    const ground = this.heavenBranchGroundPosition(branch);
    return ground === null ? null : this.generalAtGroundPosition(ground);
  }
  sexagenaryDayIndex() {
    const rigan = int(this.get('rigan'));
    const rizhi = int(this.get('rizhi'));
    return rigan === null || rizhi === null ? null : sexagenaryDayIndex({ rigan, rizhi });
  }
  civilDaySexagenaryDayIndex() {
    const index = this.sexagenaryDayIndex();
    const time = this.time();
    return index === null || !time ? null : time.hour === 23 ? mod(index - 1, 60) : index;
  }
  dayXunIndex() {
    const index = this.sexagenaryDayIndex();
    return index === null ? null : Math.trunc(index / 10);
  }
  dayXunHeadBranch() {
    const index = this.sexagenaryDayIndex();
    return index === null ? null : xunHead(index);
  }
  isBranchXunVoid(branch: number) {
    const rigan = int(this.get('rigan'));
    const rizhi = int(this.get('rizhi'));
    return rigan === null || rizhi === null ? null : isBranchXunVoid({ rigan, rizhi }, branch);
  }
  isNoblemanMovingForward() {
    const first = this.generalAtGroundPosition(0);
    const second = this.generalAtGroundPosition(1);
    return first !== null && second !== null && (first + 1) % 12 === second;
  }
  isNoblemanMovingBackward() {
    const generals = this.generals();
    const first = int(generals[0]);
    return first !== null && generals.length === 12 && Array.from(generals).every(
      (general, index) => int(general) !== null && general >= 0 && general <= 11 && general === mod(first - index, 12),
    );
  }
  noblemanGroundPosition() {
    const ground = this.generals().indexOf(0);
    return ground < 0 ? null : ground;
  }
  noblemanFrontGeneralRankAtGroundPosition(ground: number) {
    const general = this.generalAtGroundPosition(ground);
    return general !== null && general >= 1 && general <= 5 ? general : null;
  }
  noblemanRearGeneralRankAtGroundPosition(ground: number) {
    const general = this.generalAtGroundPosition(ground);
    return general !== null && general >= 6 && general <= 11 ? general : null;
  }
  isGroundPositionRidingNoblemanFrontGeneral(ground: number) {
    return this.noblemanFrontGeneralRankAtGroundPosition(ground) !== null;
  }
  isGroundPositionRidingNoblemanRearGeneral(ground: number) {
    return this.noblemanRearGeneralRankAtGroundPosition(ground) !== null;
  }
}
