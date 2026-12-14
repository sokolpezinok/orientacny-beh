export const flagsToMask = (list: { id: number; value: boolean }[]): number => list.filter((child) => child.value).reduce((a, b) => a | b.id, 0);
