export function russianCount(value: number, one: string, few: string, many: string): string {
  const count = Math.abs(Math.trunc(value));
  const lastTwo = count % 100;
  if (lastTwo >= 11 && lastTwo <= 14) return `${value} ${many}`;
  const last = count % 10;
  if (last === 1) return `${value} ${one}`;
  if (last >= 2 && last <= 4) return `${value} ${few}`;
  return `${value} ${many}`;
}

