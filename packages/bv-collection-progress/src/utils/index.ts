export function waiteElement(selector: string): Promise<Element> {
  return new Promise((resolve) => {
    const el = document.querySelector(selector);
    if (el) {
      resolve(el);
      return;
    }

    const observer = new MutationObserver(() => {
      const found = document.querySelector(selector);
      if (found) {
        observer.disconnect();
        resolve(found);
      }
    });

    const target = document.documentElement || document.body;
    observer.observe(target as Node, { childList: true, subtree: true });
  });
}

export function upsertBy<T extends Record<string, any>>(
  arr: T[],
  value: T,
  prop: string
) {
  const newArr = [...arr];
  const index = newArr.findIndex((item) => item[prop] === value[prop]);
  if (index > -1) {
    newArr.splice(index, 1);
  }
  newArr.unshift(value);

  return newArr;
}

/**
 * 将时间字符串转换为秒数
 * @param timeString 格式为 "mm:ss" 或 "hh:mm:ss" 的时间字符串
 * @returns 总秒数
 */
export function time2Second(timeString: string): number {
  const parts = timeString.split(":").map(Number);

  if (parts.some(isNaN)) {
    throw new Error("Invalid time format");
  }

  if (parts.length === 2) {
    // mm:ss 格式
    const [minutes, seconds] = parts;
    return minutes * 60 + seconds;
  } else if (parts.length === 3) {
    // hh:mm:ss 格式
    const [hours, minutes, seconds] = parts;
    return hours * 3600 + minutes * 60 + seconds;
  } else {
    throw new Error("Invalid time format");
  }
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
