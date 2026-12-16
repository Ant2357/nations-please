
export function toAstronomicalYear(year) {
  return year < 0 ? year + 1 : year;
}

export function fromAstronomicalYear(year) {
  return year <= 0 ? year - 1 : year;
}

export function addHistoricalMonths(year, month, amount) {
  const total = toAstronomicalYear(year) * 12 + (month - 1) + amount;
  const astronomicalYear = Math.floor(total / 12);
  return {
    year: fromAstronomicalYear(astronomicalYear),
    month: ((total % 12) + 12) % 12 + 1,
  };
}

export function compareHistoricalDates(aYear, aMonth, bYear, bMonth) {
  const a = toAstronomicalYear(aYear) * 12 + (aMonth - 1);
  const b = toAstronomicalYear(bYear) * 12 + (bMonth - 1);
  return a === b ? 0 : a < b ? -1 : 1;
}

export function formatHistoricalYear(year) {
  return year < 0 ? `紀元前${Math.abs(year)}年` : `西暦${year}年`;
}

export function formatHistoricalDate(year, month) {
  return `${formatHistoricalYear(year)} ${String(month).padStart(2, '0')}月`;
}
