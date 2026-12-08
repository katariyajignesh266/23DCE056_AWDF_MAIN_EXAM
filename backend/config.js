const path = require('node:path');
const fs = require('node:fs');
const rootEnv = path.resolve(__dirname, '../.env');
if (fs.existsSync(rootEnv)) process.loadEnvFile(rootEnv);

function requireSetting(name) {
  const value = process.env[name];
  if (!value?.trim()) throw new Error('Set ' + name + ' in the root .env file.');
  return value;
}

module.exports = { requireSetting };
