import { join } from 'node:path';

const dataFolder = join(import.meta.dirname, '../data');
export const rawFile = join(dataFolder, 'tas-roads-raw.geo.jsonl');
export const tasFile = join(dataFolder, 'tas-roads.geo.jsonl');
export const outFolder = join(import.meta.dirname, '../out');
