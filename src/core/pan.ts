import { readTime } from './calendar.js';
import { beijingDaylight } from './daylight.js';
import { branchElements, branches, elementRelation, mod, stemElements, stemLodgings, stems } from './correspondences.js';
import { resolveTransmissions } from './transmissions.js';

const termToGeneral = [1, 1, 0, 0, 11, 11, 10, 10, 9, 9, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2];
const noblemen = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [5, 3], [5, 3]];

export const xunHead = (index: number) => [0, 10, 8, 6, 4, 2][Math.trunc(index / 10)];

export function calculatePan(input: string) {
  const { text, solar, hour } = readTime(input);
  const fourPillars = solar.getLunarHour().getEightChar();
  const year = fourPillars.getYear().getIndex();
  const month = fourPillars.getMonth().getIndex();
  const day = fourPillars.getDay().getIndex();
  const time = fourPillars.getHour().getIndex();
  const rigan = day % 10;
  const rizhi = day % 12;
  const yuejiang = termToGeneral[solar.getTerm().getIndex()];
  const hourBranch = Math.floor((hour + 1) / 2) % 12;
  const tianpan = Array.from({ length: 12 }, (_, ground) => mod(ground + yuejiang - hourBranch, 12));

  const stemUpper = tianpan[stemLodgings[rigan]];
  const branchUpper = tianpan[rizhi];
  const sike = [rigan, stemUpper, stemUpper, tianpan[stemUpper], rizhi, branchUpper, branchUpper, tianpan[branchUpper]];
  const lowerElements = [stemElements[rigan], branchElements[stemUpper], branchElements[rizhi], branchElements[branchUpper]];
  const indexes = [1, 3, 5, 7];
  const relations = indexes.map((index, lesson) => elementRelation(branchElements[sike[index]], lowerElements[lesson]));
  const visited = new Set<string>();
  const unique = indexes.filter((index, lesson) => {
    const key = sike[index] + ':' + lowerElements[lesson];
    if (visited.has(key)) return false;
    visited.add(key);
    return true;
  });
  const upperControls = unique.filter(index => relations[(index - 1) / 2][0] === 1);
  const lowerControls = unique.filter(index => relations[(index - 1) / 2][0] === -1);
  const transmissions = resolveTransmissions(tianpan, sike, unique, upperControls, lowerControls, rigan, rizhi);
  const { sanchuan0, sanchuan1, sanchuan2 } = transmissions;

  const daylight = beijingDaylight(text);
  const nobleman = noblemen[rigan][daylight.guirenPeriod === 'day' ? 0 : 1];
  const ground = tianpan.indexOf(nobleman);
  const shunni = ground >= 5 && ground <= 10 ? -1 : 1;
  const tianjiangShun = tianpan.map((_, index) => mod(index - ground, 12));
  const tianjiangNi = tianpan.map((_, index) => mod(ground - index, 12));
  const tianjiang = [...(shunni === 1 ? tianjiangShun : tianjiangNi)];
  const riding = (branch: number) => tianjiang[tianpan.indexOf(branch)];
  const liuqin = (branch: number) => elementRelation(branchElements[branch], stemElements[rigan])[0];
  const xundun = (branch: number) => mod(branch - xunHead(day), 12);

  return {
    calculationTime: text, yuejiang,
    niangan: year % 10, nianzhi: year % 12, nian_index: year,
    yuegan: month % 10, yuezhi: month % 12, rigan, rizhi, shigan: time % 10, shizhi: time % 12,
    sizhu: [year, month, day, time].map(index => stems[index % 10] + branches[index % 12]).join(' / '),
    tianpan, sike,
    wuxingShengke0: relations[0], wuxingShengke1: relations[1], wuxingShengke2: relations[2], wuxingShengke3: relations[3],
    ...transmissions,
    liuqin0: liuqin(sanchuan0), liuqin1: liuqin(sanchuan1), liuqin2: liuqin(sanchuan2),
    xundun0: xundun(sanchuan0), xundun1: xundun(sanchuan1), xundun2: xundun(sanchuan2),
    ...daylight, shunni, tianjiang, tianjiangShun, tianjiangNi,
    sanchuan0tianjiang: riding(sanchuan0), sanchuan1tianjiang: riding(sanchuan1), sanchuan2tianjiang: riding(sanchuan2),
  };
}

export type Pan = ReturnType<typeof calculatePan>;
