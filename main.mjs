// Nested JSON flattener to dotted CSV.
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, writeSync, closeSync } from 'node:fs';

const SPECIAL = /[,"\n\r]/;

function quoted(text) {
  return SPECIAL.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

let inputText;
let outFd;
let closeOut = false;

if (existsSync('/input')) {
  const names = readdirSync('/input').filter((name) => name.endsWith('.in'));
  const inputName = names[0];
  inputText = readFileSync('/input/' + inputName, 'utf8');
  mkdirSync('/output', { recursive: true });
  outFd = openSync('/output/' + inputName.slice(0, -3) + '.out', 'w');
  closeOut = true;
} else {
  inputText = readFileSync(0, 'utf8');
  outFd = 1;
}

const rows = JSON.parse(inputText);

const chunks = [];
let chunkLength = 0;

function emit(text) {
  chunks.push(text);
  chunkLength += text.length;
  if (chunkLength >= 65536) {
    writeSync(outFd, chunks.join(''));
    chunks.length = 0;
    chunkLength = 0;
  }
}

if (rows.length === 0) {
  emit('\n');
} else {
  // 第一遍：收集全部叶子列名。
  const columnIndex = Object.create(null);
  const columns = [];

  function collectColumns(node, prefix) {
    for (const key in node) {
      const name = prefix === '' ? key : prefix + '.' + key;
      const value = node[key];
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        collectColumns(value, name);
      } else if (columnIndex[name] === undefined) {
        columnIndex[name] = 1;
        columns.push(name);
      }
    }
  }

  for (let i = 0; i < rows.length; i++) {
    collectColumns(rows[i], '');
  }

  columns.sort();
  const columnCount = columns.length;
  for (let i = 0; i < columnCount; i++) {
    columnIndex[columns[i]] = i;
  }

  // 预计算逗号串切片，行内空隙一次拼接。
  const commas = new Array(columnCount + 1);
  commas[0] = '';
  for (let i = 1; i <= columnCount; i++) {
    commas[i] = commas[i - 1] + ',';
  }

  // 表头。
  let header = '';
  for (let i = 0; i < columnCount; i++) {
    if (i > 0) header += ',';
    header += quoted(columns[i]);
  }
  emit(header + '\n');

  // 第二遍：逐行收集 (列索引, 格式化值) 对。
  const capacity = columnCount > 0 ? columnCount : 1;
  const indices = new Int32Array(capacity);
  const values = new Array(capacity);
  let pairCount = 0;

  function collectRow(node, prefix) {
    for (const key in node) {
      const name = prefix === '' ? key : prefix + '.' + key;
      const value = node[key];
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        collectRow(value, name);
      } else if (value === null || value === '') {
        continue;
      } else {
        let formatted;
        const type = typeof value;
        if (type === 'string') {
          formatted = quoted(value);
        } else if (type === 'number') {
          formatted = '' + value;
        } else if (type === 'boolean') {
          formatted = value ? 'true' : 'false';
        } else {
          formatted = quoted(JSON.stringify(value));
        }
        indices[pairCount] = columnIndex[name];
        values[pairCount] = formatted;
        pairCount++;
      }
    }
  }

  for (let r = 0; r < rows.length; r++) {
    pairCount = 0;
    collectRow(rows[r], '');

    // 对列索引做插入排序，值随之移动。
    for (let i = 1; i < pairCount; i++) {
      const index = indices[i];
      const value = values[i];
      let j = i - 1;
      while (j >= 0 && indices[j] > index) {
        indices[j + 1] = indices[j];
        values[j + 1] = values[j];
        j--;
      }
      indices[j + 1] = index;
      values[j + 1] = value;
    }

    let line;
    if (pairCount === 0) {
      line = columnCount > 0 ? commas[columnCount - 1] : '';
    } else {
      line = '';
      let previous = 0;
      for (let i = 0; i < pairCount; i++) {
        const index = indices[i];
        line += commas[index - previous] + values[i];
        previous = index;
      }
      line += commas[columnCount - 1 - previous];
    }
    emit(line + '\n');
  }
}

if (chunks.length > 0) {
  writeSync(outFd, chunks.join(''));
  chunks.length = 0;
}
if (closeOut) {
  closeSync(outFd);
}
