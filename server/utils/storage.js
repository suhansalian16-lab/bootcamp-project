const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'reports.json');

/**
 * Ensures data file directory and file exists
 */
async function ensureStorage() {
  try {
    const dir = path.dirname(DATA_FILE);
    await fs.mkdir(dir, { recursive: true });
    try {
      await fs.access(DATA_FILE);
    } catch {
      // Create empty array if file doesn't exist
      await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2), 'utf8');
    }
  } catch (err) {
    console.error('Storage initialization error:', err);
  }
}

/**
 * Read all reports from storage
 */
async function readReports() {
  await ensureStorage();
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading reports file:', err);
    return [];
  }
}

/**
 * Write reports list to storage
 */
async function writeReports(reports) {
  await ensureStorage();
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(reports, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing reports file:', err);
    throw err;
  }
}

module.exports = {
  readReports,
  writeReports,
  ensureStorage
};
