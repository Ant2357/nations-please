import { formatHistoricalDate } from './dates.js';

function hasFaction(polity, factionId, year) {
  return polity.factions.some((membership) => (
    membership.id === factionId
    && membership.startYear <= year
    && membership.endYear >= year
  ));
}

function hasAnyFaction(polity, factionIds, year) {
  return factionIds.some((id) => hasFaction(polity, id, year));
}

function hasTrait(polity, traitId, year) {
  return polity.traits.some((trait) => (
    trait.id === traitId
    && trait.startYear <= year
    && trait.endYear >= year
  ));
}

function hasAnyTrait(polity, traitIds, year) {
  return traitIds.some((id) => hasTrait(polity, id, year));
}

const TRAIT_LABELS = {
  navalPower: '海軍・海運力',
  colonialEmpire: '植民地帝国',
  continentalPower: '大陸勢力',
  industrialPower: '工業力',
  islandState: '島国',
  multiethnicEmpire: '多民族帝国',
  agrarianEmpire: '農業帝国',
};

export function describeCondition(condition) {
  if (condition.kind === 'valid') return '旅券の有効期限が切れていないこと';
  if (condition.kind === 'faction') {
    return `${condition.label}${condition.allow ? 'に属すること' : 'に属さないこと'}`;
  }
  if (condition.kind === 'factionAny') {
    return `${condition.label}${condition.allow ? 'に属すること' : 'に属さないこと'}`;
  }
  if (condition.kind === 'traitAny') {
    return `歴史的特徴に「${condition.values.map((value) => TRAIT_LABELS[value] ?? value).join('」または「')}」を持つこと`;
  }
  return '通達に記載された条件を満たすこと';
}

export function evaluatePerson(person, rule) {
  const year = rule.scenarioYear;
  const date = {
    issue: formatHistoricalDate(person.issueYear, person.issueMonth),
    expiry: formatHistoricalDate(person.expiryYear, person.expiryMonth),
    inspection: formatHistoricalDate(person.inspectionYear, person.inspectionMonth),
  };

  const explanations = rule.checks.map((condition) => {
    let matched = false;
    if (condition.kind === 'valid') matched = !person.expired;
    if (condition.kind === 'faction') {
      matched = hasFaction(person.polity, condition.value, year) === condition.allow;
    }
    if (condition.kind === 'factionAny') {
      matched = hasAnyFaction(person.polity, condition.values, year) === condition.allow;
    }
    if (condition.kind === 'traitAny') {
      matched = hasAnyTrait(person.polity, condition.values, year) === condition.allow;
    }

    let reason = matched ? condition.yes : condition.no;
    if (condition.kind === 'valid') {
      reason = person.expired
        ? `旅券の有効期限が切れています（発行：${date.issue}／期限：${date.expiry}／審査：${date.inspection}）。`
        : `旅券は有効です（発行：${date.issue}／期限：${date.expiry}／審査：${date.inspection}）。`;
    }
    return { matched, reason };
  });

  return {
    allowed: explanations.every((item) => item.matched),
    explanations,
  };
}
