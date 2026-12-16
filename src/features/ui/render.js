import { formatHistoricalYear, formatHistoricalDate } from '../game/dates.js';
import { describeCondition } from '../game/engine.js';

export const $ = (id) => document.getElementById(id);

function setText(id, value) {
  $(id).textContent = String(value);
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = String(text);
  return element;
}

export function renderRule(rule, dayNumber, dayCount, archiveMode = true) {
  setText('dayStat', dayNumber);
  setText('dayLabel', `DAY ${dayNumber} · ${rule.scenarioLabel}`);
  setText('ruleIntro', archiveMode ? rule.intro : '通達の補足表示を停止中。条件文と基準年を確認してください。');
  setText('dayProgress', `本日の審査 ${dayCount} / 5`);

  const list = $('ruleList');
  list.replaceChildren();
  rule.checks.forEach((condition) => list.append(makeElement('li', '', describeCondition(condition))));
}

export function renderPerson(person) {
  setText('pName', person.name);
  setText('pCountry', person.polity.name);
  setText('pBirth', formatHistoricalYear(person.birthYear));
  setText('pNumber', person.number);
  setText('pIssue', formatHistoricalDate(person.issueYear, person.issueMonth));
  setText('pExpiry', formatHistoricalDate(person.expiryYear, person.expiryMonth));
  setText('pInspection', formatHistoricalDate(person.inspectionYear, person.inspectionMonth));
  setText('pOffice', person.polity.office);
  setText('pPurpose', person.purpose);
  setText('portrait', person.polity.icon);

  $('result').className = 'result';
  $('result').textContent = '旅券と本日の通達を照合し、判定してください。';
  $('approve').disabled = false;
  $('deny').disabled = false;
  $('nextBtn').disabled = true;
  setText('queueInfo', '審査対象の旅人を確認してください。');
}

export function renderSessionStats(session) {
  setText('money', `¤ ${session.money}`);
  setText('warnings', `${session.warnings} / 3`);
  setText('score', session.score);
  setText('dayProgress', `本日の審査 ${session.dayCount} / 5`);
}

export function renderDecision({ correct, allowed, warnings, explanations }) {
  const result = $('result');
  result.replaceChildren();
  result.className = `result ${correct ? 'good' : 'bad'}`;

  const heading = makeElement('strong', '', correct
    ? '判定正解。+¤10 / +100点'
    : `誤審。罰金 ¤15／警告 ${warnings}/3`);
  result.append(heading, document.createElement('br'));

  if (!correct) {
    result.append(document.createTextNode(`正しい処理：${allowed ? '許可 APPROVE' : '拒否 DENY'}`));
    result.append(document.createElement('br'));
  }

  explanations.forEach(({ reason }) => {
    result.append(document.createTextNode(`・${reason}`));
    result.append(document.createElement('br'));
  });

  $('approve').disabled = true;
  $('deny').disabled = true;
  $('nextBtn').disabled = false;
  setText('queueInfo', correct ? '審査完了。次の旅人へ。' : '誤審を記録しました。');
}

export function renderLog(entries) {
  const log = $('log');
  log.replaceChildren();
  if (entries.length === 0) {
    log.textContent = '勤務記録はまだありません。';
    return;
  }
  entries.slice(0, 6).forEach((entry, index) => {
    if (index > 0) log.append(document.createElement('br'));
    log.append(document.createTextNode(entry));
  });
}

export function renderDayNotice(rule, dayNumber) {
  setText('dayNoticeTitle', `DAY ${dayNumber}`);
  setText('dayNoticeRule', `${rule.title} · ${rule.scenarioLabel}`);
  setText('dayNoticeIntro', rule.intro);
  const list = $('dayNoticeList');
  list.replaceChildren();
  rule.checks.forEach((condition) => list.append(makeElement('li', '', describeCondition(condition))));
  $('dayModal').classList.add('open');
  $('dayModal').setAttribute('aria-hidden', 'false');
  $('dayNoticeClose').focus();
}

export function closeDayNotice() {
  $('dayModal').classList.remove('open');
  $('dayModal').setAttribute('aria-hidden', 'true');
}

export function setModalOpen(id, open) {
  const modal = $(id);
  modal.classList.toggle('open', open);
  modal.setAttribute('aria-hidden', String(!open));
}

export function renderGameOver({ completed, score, money, day }) {
  const overlay = $('overlay');
  const box = $('startbox');
  box.replaceChildren();
  box.append(makeElement('h1', '', completed ? '勤務完了' : '勤務終了'));
  box.append(makeElement('p', '', completed
    ? '全10日間の審査を完了しました。歴史資料局の勤務記録にあなたの功績が残されます。'
    : '警告が3回に達しました。審査官としての勤務は終了です。'));
  box.append(makeElement('p', '', `最終スコア：${score}点\n残金：¤ ${money}\n勤務日数：${day}日`));
  const restart = makeElement('button', '', '最初から再開');
  restart.type = 'button';
  restart.addEventListener('click', () => window.location.reload());
  box.append(restart);
  overlay.classList.remove('hidden');
}

function formatMemberships(polity, factionMap) {
  if (!polity.factions.length) return '—';
  return polity.factions.map((membership) => {
    const name = factionMap.get(membership.id)?.name ?? membership.id;
    return `${name}（${membership.startYear}〜${membership.endYear}年）`;
  }).join('／');
}

function formatTraits(polity) {
  if (!polity.traits.length) return '—';
  return polity.traits.map((trait) => `${trait.label}（${trait.startYear}〜${trait.endYear}年）`).join('、');
}

function appendTable(container, headers, rows) {
  const table = makeElement('table', 'archive-table');
  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  headers.forEach((header) => headerRow.append(makeElement('th', '', header)));
  thead.append(headerRow);
  table.append(thead);
  const tbody = document.createElement('tbody');
  rows.forEach((row) => {
    const tr = document.createElement('tr');
    row.forEach((cell) => tr.append(makeElement('td', '', cell)));
    tbody.append(tr);
  });
  table.append(tbody);
  container.append(table);
}

export function renderArchive(container, { polities, factions, rules }) {
  container.replaceChildren();
  container.append(makeElement('p', '', 'この資料室はゲーム内の審査用に整理した概説データです。陣営・属性には適用期間があり、国家の全存続期間に固定された性質ではありません。'));

  const factionMap = new Map(factions.map((faction) => [faction.id, faction]));
  container.append(makeElement('h4', '', '通達と基準年'));
  appendTable(container, ['DAY', '基準年', '通達'], rules.map((rule) => [String(rule.day), rule.scenarioLabel, rule.title]));

  container.append(makeElement('h4', '', '通達で使う歴史区分'));
  appendTable(container, ['識別名', '説明'], factions.map((faction) => [faction.name, faction.description]));

  container.append(makeElement('h4', '', '国・勢力データベース'));
  appendTable(container, ['国・勢力', '存続・活動時期', '地域', '時期別の陣営所属', '時期別の歴史的属性'],
    polities.map((polity) => [
      polity.name,
      polity.period,
      polity.region,
      formatMemberships(polity, factionMap),
      formatTraits(polity),
    ]));

  container.append(makeElement('h4', '', '審査上の注意'));
  const notes = [
    '三国同盟（戦前のドイツ・オーストリア＝ハンガリー・イタリアの枠組み）と、第一次世界大戦の中央同盟国は同じ概念ではありません。イタリアは1915年に協商側で参戦しました。',
    'プロイセン王国は1871年以降も王国として存続しましたが、ドイツ帝国を構成する一部であり、独立した対外陣営としては扱っていません。',
    '第二次世界大戦のイタリアは1940年に枢軸側で参戦し、1943年の休戦後は王国政府が連合国側と協力しました。判定は基準年に基づきます。',
    'ワルシャワ条約機構は1955年成立です。1960年の通達では、成立後の加盟状況を照合します。',
    '旅券の様式・発行日・有効期間はゲーム用の架空ルールです。実際の古代・近世国家で現代型パスポートが発行されていたという意味ではありません。',
    '旅人の氏名はゲーム上の架空名です。歴史上の個人や特定集団の人口構成を再現するものではありません。',
  ];
  const list = document.createElement('ul');
  notes.forEach((note) => list.append(makeElement('li', '', note)));
  container.append(list);
}
