import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const polities = require('../src/data/polities.json');
const factions = require('../src/data/factions.json');
const rules = require('../src/data/rules.json');
import { addHistoricalMonths, compareHistoricalDates, formatHistoricalYear } from '../src/features/game/dates.js';
import { createPerson, getActivePolities } from '../src/features/game/personFactory.js';
import { evaluatePerson } from '../src/features/game/engine.js';

const factionIds = new Set(factions.map((faction) => faction.id));
const traitIds = new Set([
  'navalPower', 'colonialEmpire', 'continentalPower', 'industrialPower',
  'islandState', 'multiethnicEmpire', 'agrarianEmpire',
]);

test('historical calendar skips year zero', () => {
  assert.equal(formatHistoricalYear(-1), '紀元前1年');
  assert.equal(formatHistoricalYear(1), '西暦1年');
  assert.deepEqual(addHistoricalMonths(-1, 12, 1), { year: 1, month: 1 });
  assert.equal(compareHistoricalDates(-1, 12, 1, 1), -1);
});

test('polity and membership periods are valid', () => {
  assert.equal(new Set(polities.map((p) => p.id)).size, polities.length, 'polity IDs must be unique');
  for (const polity of polities) {
    assert.ok(polity.startYear <= polity.endYear, `${polity.id}: invalid state period`);
    for (const membership of polity.factions) {
      assert.ok(factionIds.has(membership.id), `${polity.id}: unknown faction ${membership.id}`);
      assert.ok(membership.startYear <= membership.endYear, `${polity.id}: invalid faction period`);
    }
    for (const trait of polity.traits) {
      assert.ok(traitIds.has(trait.id), `${polity.id}: unknown trait ${trait.id}`);
      assert.ok(trait.startYear <= trait.endYear, `${polity.id}: invalid trait period`);
    }
  }
});

test('every rule has active applicant polities and valid references', () => {
  assert.equal(rules.length, 10);
  for (const rule of rules) {
    assert.ok(getActivePolities(polities, rule.scenarioYear).length > 0, `no candidates on day ${rule.day}`);
    for (const condition of rule.checks) {
      if (condition.kind === 'faction') assert.ok(factionIds.has(condition.value));
      if (condition.kind === 'factionAny') condition.values.forEach((id) => assert.ok(factionIds.has(id)));
      if (condition.kind === 'traitAny') condition.values.forEach((id) => assert.ok(traitIds.has(id)));
    }
  }
});

test('person generation and historical adjudication work across all days', () => {
  for (const rule of rules) {
    for (let index = 0; index < 50; index += 1) {
      const person = createPerson(polities, rule);
      assert.ok(person.polity.startYear <= rule.scenarioYear);
      assert.ok(person.polity.endYear >= rule.scenarioYear);
      const verdict = evaluatePerson(person, rule);
      assert.equal(typeof verdict.allowed, 'boolean');
      assert.equal(verdict.explanations.length, rule.checks.length);
    }
  }
});

test('Italy is Entente, not Central Powers, in the 1916 scenario', () => {
  const italy = polities.find((p) => p.id === 'italy_kingdom');
  const ententeRule = rules.find((r) => r.day === 2);
  const centralRule = rules.find((r) => r.day === 6);
  const passport = {
    polity: italy,
    expired: false,
    issueYear: 1914,
    issueMonth: 1,
    expiryYear: 1920,
    expiryMonth: 1,
    inspectionYear: 1916,
    inspectionMonth: 8,
  };
  assert.equal(evaluatePerson(passport, ententeRule).allowed, true);
  assert.equal(evaluatePerson(passport, centralRule).allowed, false);
});
