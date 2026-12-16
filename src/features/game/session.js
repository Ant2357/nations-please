export function createInitialSession() {
  return {
    dayIndex: 0,
    personIndex: 0,
    dayCount: 0,
    money: 0,
    warnings: 0,
    score: 0,
    currentPerson: null,
    answered: false,
    started: false,
    gameOver: false,
    completed: false,
    archiveMode: true,
    muted: false,
    historyLog: [],
  };
}
