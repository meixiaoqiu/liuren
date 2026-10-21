export const stems = Object.freeze(['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸', '空', '空'] as const);
export const branches = Object.freeze(['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const);
export const elements = Object.freeze(['木', '火', '土', '金', '水'] as const);
export const generals = Object.freeze(['贵人', '螣蛇', '朱雀', '六合', '勾陈', '青龙', '天空', '白虎', '太常', '玄武', '太阴', '天后'] as const);
export const methods = Object.freeze(['未知', '元首', '重审', '比用', '比用知一', '涉害', '涉害见机', '涉害察微', '涉害缀瑕', '遥克蒿矢', '遥克弹射', '昴星虎视', '昴星冬蛇掩目', '别责', '八专', '八专独足', '伏吟不虞', '伏吟自任', '伏吟自信', '伏吟杜传', '反吟无依', '反吟无亲'] as const);
export const stemElements = Object.freeze([0, 0, 1, 1, 2, 2, 3, 3, 4, 4] as const);
export const branchElements = Object.freeze([4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4] as const);
export const stemLodgings = Object.freeze([2, 4, 5, 7, 5, 7, 8, 10, 11, 1] as const);
export const punishments = Object.freeze([3, 10, 5, 0, 4, 8, 6, 1, 2, 9, 7, 11] as const);
export const mod = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;

const relationships = [[0, '无'], [2, '上生下'], [1, '上克下'], [-1, '下贼上'], [-2, '下生上']] as const;
export function elementRelation(upper: number, lower: number) {
  return [...relationships[mod(lower - upper, 5)]] as const;
}
