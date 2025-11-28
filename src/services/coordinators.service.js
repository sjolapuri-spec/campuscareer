import { readJSON } from '../utils/jsonDb.js';

const COORDINATORS_FILE = 'coordinators.json';

export async function listCoordinators() {
  return readJSON(COORDINATORS_FILE);
}

export async function findCoordinatorByCredentials({ username, password }) {
  if (!username || !password) return null;
  const coordinators = await listCoordinators();
  return coordinators.find(
    (coordinator) =>
      coordinator.username?.toLowerCase() === username.toLowerCase() && coordinator.password === password,
  );
}
