export function getEnumKeyByValue(enumObj: any, value: number): string {
  return Object.keys(enumObj).find(key => enumObj[key] === value) || '';
}