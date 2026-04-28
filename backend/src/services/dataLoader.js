const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '../../../data');

function loadJSON(filename) {
  const filePath = path.join(DATA_DIR, filename);
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

let _cache = null;

function loadAllData() {
  if (_cache) return _cache;

  const orders = loadJSON('order.json');
  const mfCentral = loadJSON('mf_cental.json');
  const accountAggregator = loadJSON('finarkein_aa_transactions.json');

  _cache = { orders, mfCentral, accountAggregator };
  return _cache;
}

module.exports = { loadAllData };
