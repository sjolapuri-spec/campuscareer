import { promises as fs } from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');

const getFilePath = (fileName) => path.join(DATA_DIR, fileName);

export async function readJSON(fileName) {
  const filePath = getFilePath(fileName);
  const data = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(data);
}

export async function writeJSON(fileName, payload) {
  const filePath = getFilePath(fileName);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(payload, null, 2), 'utf-8');
}

export async function updateJSON(fileName, updater) {
  const current = await readJSON(fileName);
  const updated = await updater(JSON.parse(JSON.stringify(current)));
  await writeJSON(fileName, updated);
  return updated;
}
