import './styles/main.css';
import polities from './data/polities.json';
import factions from './data/factions.json';
import rules from './data/rules.json';
import { createInitialSession } from './features/game/session.js';
import { createPerson } from './features/game/personFactory.js';
import { evaluatePerson } from './features/game/engine.js';
import { createSoundManager } from './features/audio/sound.js';
import {
  $, renderRule, renderPerson, renderSessionStats, renderDecision, renderLog,
  renderDayNotice, closeDayNotice, setModalOpen, renderGameOver, renderArchive,
} from './features/ui/render.js';

const session = createInitialSession();
const sound = createSoundManager();

function activeRule() {
  return rules[session.dayIndex];
}

function showPerson() {
  session.currentPerson = createPerson(polities, activeRule());
  session.answered = false;
  renderPerson(session.currentPerson);
  renderSessionStats(session);
  $('queueInfo').textContent = `審査対象 ${session.personIndex + 1} 人目 · 基準年 ${activeRule().scenarioLabel}`;
}

function renderCurrentRule() {
  renderRule(activeRule(), session.dayIndex + 1, session.dayCount, session.archiveMode);
}

function decide(approve) {
  if (!session.currentPerson || session.answered || session.gameOver || session.completed) return;
  session.answered = true;

  const verdict = evaluatePerson(session.currentPerson, activeRule());
  const correct = approve === verdict.allowed;
  const stamp = $('stamp');
  stamp.textContent = approve ? 'APPROVED' : 'DENIED';
  stamp.style.color = approve ? '#28613b' : '#9a3029';
  stamp.classList.remove('show');
  void stamp.offsetWidth;
  stamp.classList.add('show');
  sound.play('stamp');

  if (correct) {
    session.money += 10;
    session.score += 100;
    sound.play('good');
  } else {
    session.money = Math.max(0, session.money - 15);
    session.warnings += 1;
    sound.play('bad');
  }

  renderDecision({
    correct,
    allowed: verdict.allowed,
    warnings: session.warnings,
    explanations: verdict.explanations,
  });
  renderSessionStats(session);

  const record = `Day ${session.dayIndex + 1} / ${session.currentPerson.polity.name}：${correct ? '正解' : '誤審'}（正答：${verdict.allowed ? '許可' : '拒否'}）`;
  session.historyLog.unshift(record);
  renderLog(session.historyLog);
}

function finishGame(completed = false) {
  session.gameOver = !completed;
  session.completed = completed;
  renderGameOver({
    completed,
    score: session.score,
    money: session.money,
    day: session.dayIndex + 1,
  });
}

function nextPerson() {
  if (!session.answered) return;
  if (session.warnings >= 3) {
    finishGame(false);
    return;
  }

  session.dayCount += 1;
  session.personIndex += 1;
  if (session.dayCount >= 5) {
    if (session.dayIndex >= rules.length - 1) {
      finishGame(true);
      return;
    }
    session.dayIndex += 1;
    session.dayCount = 0;
    session.personIndex = 0;
    renderCurrentRule();
    sound.play('day');
    showPerson();
    renderDayNotice(activeRule(), session.dayIndex + 1);
    return;
  }

  renderCurrentRule();
  showPerson();
}

function openArchive() {
  renderArchive($('archiveContent'), { polities, factions, rules });
  setModalOpen('archiveModal', true);
  $('closeArchive').focus();
}

function startGame() {
  session.started = true;
  $('overlay').classList.add('hidden');
  renderCurrentRule();
  showPerson();
  sound.play('day');
}

$('startBtn').addEventListener('click', startGame);
$('approve').addEventListener('click', () => decide(true));
$('deny').addEventListener('click', () => decide(false));
$('nextBtn').addEventListener('click', nextPerson);
$('dayNoticeClose').addEventListener('click', () => {
  closeDayNotice();
  sound.play('good');
});
$('archiveBtn').addEventListener('click', openArchive);
$('closeArchive').addEventListener('click', () => setModalOpen('archiveModal', false));
$('archiveModal').addEventListener('click', (event) => {
  if (event.target === $('archiveModal')) setModalOpen('archiveModal', false);
});
$('hintBtn').addEventListener('click', () => {
  session.archiveMode = !session.archiveMode;
  $('hintBtn').textContent = `資料モード：${session.archiveMode ? 'ON' : 'OFF'}`;
  $('archiveBtn').disabled = !session.archiveMode;
  renderCurrentRule();
});
$('muteBtn').addEventListener('click', () => {
  session.muted = !session.muted;
  sound.setMuted(session.muted);
  $('muteBtn').textContent = session.muted ? '♪ OFF' : '♪ ON';
  if (!session.muted) sound.play('good');
});
$('soundTest').addEventListener('click', () => sound.play('stamp'));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    setModalOpen('archiveModal', false);
    closeDayNotice();
  }
});
