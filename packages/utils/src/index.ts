export function upsertBy<T, K extends keyof T>(
  arr: readonly T[],
  value: T,
  prop: K
): T[] {
  const newArr = [...arr];
  const index = newArr.findIndex((item) => item[prop] === value[prop]);
  if (index > -1) {
    newArr.splice(index, 1);
  }
  newArr.unshift(value);

  return newArr;
}

export function timeToSeconds(timeString: string): number {
  const parts = timeString.split(":").map(Number);

  if (parts.some(isNaN)) {
    throw new Error("Invalid time format");
  }

  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return minutes * 60 + seconds;
  }

  if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return hours * 3600 + minutes * 60 + seconds;
  }

  throw new Error("Invalid time format");
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
