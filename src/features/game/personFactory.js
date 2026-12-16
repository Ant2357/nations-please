import { addHistoricalMonths, compareHistoricalDates, formatHistoricalDate } from './dates.js';

const NAMES = [
  'アウレリウス・マルケルス', 'エレナ・ヴァレンティナ', 'ジャン・ド・モンフォール',
  'ウィレム・ファン・デル・メール', 'アブドゥッラー・チェレビ', 'イサベル・デ・ロハス',
  'トマス・アルバレス', 'ハインリヒ・フォン・ケーニヒ', 'ミハイル・ペトロフ',
  'リー・ウェン', 'サクラ・タチバナ', 'マルガレータ・ホルン', 'ジョヴァンニ・ロッシ',
  'アナスタシア・イワノワ', 'エドワード・ハリントン', 'フランツ・バウアー',
  'カルロス・メンドーサ', 'アミール・ハサン', 'ピョートル・ノヴァク', 'マリア・デ・ソウザ',
];

const PURPOSES = [
  '商取引', '親族訪問', '留学・学術研究', '外交使節', '巡礼',
  '港湾労働', '軍務に関する連絡', '職人としての移住', '帰郷', '交易路の調査',
];

function randomFrom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getActivePolities(polities, year) {
  return polities.filter((polity) => polity.startYear <= year && polity.endYear >= year);
}

export function createPerson(polities, rule) {
  const eligible = getActivePolities(polities, rule.scenarioYear);
  if (eligible.length === 0) {
    throw new Error(`No polity is configured for scenario year ${rule.scenarioYear}.`);
  }

  const polity = randomFrom(eligible);
  const birthYear = rule.scenarioYear - randomInt(18, 62);
  const earliestIssueYear = Math.max(polity.startYear, birthYear + 18);
  const latestIssueYear = Math.max(earliestIssueYear, rule.scenarioYear);
  const issueYear = randomInt(earliestIssueYear, latestIssueYear);
  const issueMonth = issueYear === rule.scenarioYear ? randomInt(1, 7) : randomInt(1, 12);
  const expiryDate = addHistoricalMonths(issueYear, issueMonth, randomInt(36, 96));
  const inspectionMonth = 8;
  const expired = compareHistoricalDates(
    rule.scenarioYear,
    inspectionMonth,
    expiryDate.year,
    expiryDate.month,
  ) > 0;

  return {
    name: randomFrom(NAMES),
    polity,
    birthYear,
    number: `HA-${randomInt(1000, 9999)}-${String.fromCharCode(65 + randomInt(0, 25))}`,
    issueYear,
    issueMonth,
    expiryYear: expiryDate.year,
    expiryMonth: expiryDate.month,
    inspectionYear: rule.scenarioYear,
    inspectionMonth,
    purpose: randomFrom(PURPOSES),
    expired,
  };
}

export function personDateSummary(person) {
  return {
    issue: formatHistoricalDate(person.issueYear, person.issueMonth),
    expiry: formatHistoricalDate(person.expiryYear, person.expiryMonth),
    inspection: formatHistoricalDate(person.inspectionYear, person.inspectionMonth),
  };
}
