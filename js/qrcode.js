/**
 * 零依赖标准 QR Code (ISO/IEC 18004) 生成器（Byte 模式 · 纠错等级 M · 支持 Version 1–10）
 * 暴露全局 window.AaronQR = { drawToCanvas, exportCardPng }
 */
(function (global) {
  'use strict';

  // GF(256) 对数/反对数表，本原多项式 x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      EXP[i] = EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(ecLen) {
    let poly = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeRemainder(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const res = new Uint8Array(data.length + ecLen);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // EC Level M (00) 下 Version 1-10 参数: [totalDataBytes, ecPerBlock, [group1Count, group1Data], [group2Count, group2Data]]
  const VERSION_TABLE_M = [
    null,
    [16, 10, [1, 16], [0, 0]],
    [28, 16, [1, 28], [0, 0]],
    [44, 26, [1, 44], [0, 0]],
    [64, 18, [2, 32], [0, 0]],
    [86, 24, [2, 43], [0, 0]],
    [108, 16, [4, 27], [0, 0]],
    [124, 18, [4, 31], [0, 0]],
    [154, 22, [2, 38], [2, 39]],
    [182, 22, [3, 36], [2, 37]],
    [216, 26, [4, 43], [1, 44]],
  ];

  const ALIGN_POS = [
    null,
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
  ];

  function encodeUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    const utf8 = unescape(encodeURIComponent(str));
    const arr = new Uint8Array(utf8.length);
    for (let i = 0; i < utf8.length; i++) arr[i] = utf8.charCodeAt(i);
    return arr;
  }

  function chooseVersion(byteLen) {
    for (let v = 1; v <= 10; v++) {
      const capBits = VERSION_TABLE_M[v][0] * 8;
      const lenBits = v <= 9 ? 8 : 16;
      const needed = 4 + lenBits + byteLen * 8;
      if (needed <= capBits) return v;
    }
    throw new Error('URL 太长，超过二维码容量限制');
  }

  function buildCodewords(bytes, version) {
    const spec = VERSION_TABLE_M[version];
    const totalData = spec[0];
    const ecLen = spec[1];
    const g1 = spec[2];
    const g2 = spec[3];

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) {
        bits.push((val >>> i) & 1);
      }
    };

    // Byte mode (0100)
    pushBits(0b0100, 4);
    pushBits(bytes.length, version <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) {
      pushBits(bytes[i], 8);
    }

    const totalDataBits = totalData * 8;
    const termLen = Math.min(4, totalDataBits - bits.length);
    pushBits(0, termLen);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataBytes.push(b);
    }
    const padBytes = [0xec, 0x11];
    let pIdx = 0;
    while (dataBytes.length < totalData) {
      dataBytes.push(padBytes[pIdx % 2]);
      pIdx++;
    }

    // 分块并生成纠错码
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    const addBlocks = (count, size) => {
      for (let i = 0; i < count; i++) {
        const blk = new Uint8Array(dataBytes.slice(offset, offset + size));
        offset += size;
        dataBlocks.push(blk);
        ecBlocks.push(rsComputeRemainder(blk, ecLen));
      }
    };
    addBlocks(g1[0], g1[1]);
    addBlocks(g2[0], g2[1]);

    const finalBytes = [];
    const maxDataLen = Math.max(g1[1], g2[1]);
    for (let i = 0; i < maxDataLen; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) finalBytes.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < ecLen; i++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        finalBytes.push(ecBlocks[b][i]);
      }
    }
    return finalBytes;
  }

  function createMatrix(version, codewords) {
    const size = version * 4 + 17;
    const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    const setMod = (r, c, val, func) => {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      grid[r][c] = val ? 1 : 0;
      if (func) isFunc[r][c] = 1;
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const val =
            inBox &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setMod(r, c, val, true);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    const pos = ALIGN_POS[version];
    for (let i = 0; i < pos.length; i++) {
      for (let j = 0; j < pos.length; j++) {
        const cr = pos[i];
        const cc = pos[j];
        if (isFunc[cr][cc]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const val = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
            setMod(cr + dr, cc + dc, val, true);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setMod(6, i, i % 2 === 0, true);
      if (!isFunc[i][6]) setMod(i, 6, i % 2 === 0, true);
    }

    // Dark module
    setMod(size - 8, 8, 1, true);

    // Reserve format & version info areas
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) isFunc[8][i] = 1;
      if (!isFunc[i][8]) isFunc[i][8] = 1;
    }
    for (let i = size - 8; i < size; i++) {
      isFunc[8][i] = 1;
      isFunc[i][8] = 1;
    }
    if (version >= 7) {
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 3; j++) {
          isFunc[i][size - 11 + j] = 1;
          isFunc[size - 11 + j][i] = 1;
        }
      }
    }

    // Fill data bits in zigzag
    let byteIdx = 0;
    let bitIdx = 7;
    const nextBit = () => {
      if (byteIdx >= codewords.length) return 0;
      const b = (codewords[byteIdx] >>> bitIdx) & 1;
      bitIdx--;
      if (bitIdx < 0) {
        bitIdx = 7;
        byteIdx++;
      }
      return b;
    };

    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let i = 0; i < size; i++) {
        const r = upward ? size - 1 - i : i;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!isFunc[r][c]) {
            grid[r][c] = nextBit();
          }
        }
      }
      upward = !upward;
    }

    // Mask selection (0..7)
    const maskFn = [
      (r, c) => (r + c) % 2 === 0,
      (r) => r % 2 === 0,
      (_r, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
      (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
      (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
    ];

    let bestMask = 0;
    let bestScore = Infinity;
    let bestGrid = null;

    for (let m = 0; m < 8; m++) {
      const candidate = grid.map((row, r) => {
        const copy = new Int8Array(row);
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && maskFn[m](r, c)) {
            copy[c] ^= 1;
          }
        }
        return copy;
      });
      writeFormatBits(candidate, m);
      if (version >= 7) writeVersionBits(candidate, version);
      const score = penaltyScore(candidate);
      if (score < bestScore) {
        bestScore = score;
        bestMask = m;
        bestGrid = candidate;
      }
    }
    return bestGrid || grid;
  }

  function writeFormatBits(mat, maskId) {
    // EC Level M = 00
    const data = (0b00 << 3) | maskId;
    let rem = data << 10;
    const poly = 0b10100110111;
    for (let i = 4; i >= 0; i--) {
      if ((rem >>> (i + 10)) & 1) rem ^= poly << i;
    }
    const fmt = ((data << 10) | rem) ^ 0x5412;
    const size = mat.length;
    for (let i = 0; i <= 5; i++) mat[8][i] = (fmt >>> i) & 1;
    mat[8][7] = (fmt >>> 6) & 1;
    mat[8][8] = (fmt >>> 7) & 1;
    mat[7][8] = (fmt >>> 8) & 1;
    for (let i = 9; i < 15; i++) mat[14 - i][8] = (fmt >>> i) & 1;

    for (let i = 0; i < 8; i++) mat[8][size - 1 - i] = (fmt >>> i) & 1;
    for (let i = 8; i < 15; i++) mat[size - 15 + i][8] = (fmt >>> i) & 1;
  }

  function writeVersionBits(mat, version) {
    let rem = version << 12;
    const poly = 0b1111100100101;
    for (let i = 5; i >= 0; i--) {
      if ((rem >>> (i + 12)) & 1) rem ^= poly << i;
    }
    const bits = (version << 12) | rem;
    const size = mat.length;
    for (let i = 0; i < 18; i++) {
      const bit = (bits >>> i) & 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      mat[a][b] = bit;
      mat[b][a] = bit;
    }
  }

  function penaltyScore(mat) {
    const n = mat.length;
    let score = 0;
    for (let r = 0; r < n; r++) {
      let run = 1;
      for (let c = 1; c < n; c++) {
        if (mat[r][c] === mat[r][c - 1]) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let c = 0; c < n; c++) {
      let run = 1;
      for (let r = 1; r < n; r++) {
        if (mat[r][c] === mat[r - 1][c]) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const s = mat[r][c] + mat[r][c + 1] + mat[r + 1][c] + mat[r + 1][c + 1];
        if (s === 0 || s === 4) score += 3;
      }
    }
    return score;
  }

  function makeMatrix(text) {
    const bytes = encodeUtf8Bytes(text || 'https://aaronchen.pages.dev');
    const version = chooseVersion(bytes.length);
    const codewords = buildCodewords(bytes, version);
    return createMatrix(version, codewords);
  }

  function drawToCanvas(canvas, text, opts) {
    const options = opts || {};
    const pxSize = options.size || 240;
    const quiet = options.quiet !== undefined ? options.quiet : 3;
    const fg = options.fg || '#141413';
    const bg = options.bg || '#FFFFFF';

    const mat = makeMatrix(text);
    const mods = mat.length + quiet * 2;
    const cell = Math.max(2, Math.floor(pxSize / mods));
    const realSize = cell * mods;

    canvas.width = realSize;
    canvas.height = realSize;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, realSize, realSize);
    ctx.fillStyle = fg;

    for (let r = 0; r < mat.length; r++) {
      for (let c = 0; c < mat.length; c++) {
        if (mat[r][c] === 1) {
          ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
        }
      }
    }
  }

  function exportCardPng(text, nameCn, subTitle) {
    const card = document.createElement('canvas');
    card.width = 720;
    card.height = 900;
    const ctx = card.getContext('2d');

    // 美术馆暖纸白底
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, card.width, card.height);

    // 极细外框
    ctx.strokeStyle = '#E5E2DC';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, card.width - 56, card.height - 56);

    // 顶部标头
    ctx.fillStyle = '#8F8D87';
    ctx.font = '500 18px "SF Mono", Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PORTFOLIO & RESUME · SCAN TO VIEW', card.width / 2, 92);

    // 白色二维码底框
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(120, 128, 480, 480);
    ctx.strokeStyle = '#E5E2DC';
    ctx.strokeRect(120, 128, 480, 480);

    const qrCanvas = document.createElement('canvas');
    drawToCanvas(qrCanvas, text, { size: 420, quiet: 3, fg: '#141413', bg: '#FFFFFF' });
    const qrX = Math.round((card.width - qrCanvas.width) / 2);
    const qrY = Math.round(128 + (480 - qrCanvas.height) / 2);
    ctx.drawImage(qrCanvas, qrX, qrY);

    // 姓名与定位
    ctx.fillStyle = '#141413';
    ctx.font = '600 40px "PingFang SC", sans-serif';
    ctx.fillText(nameCn || '陈耀隆 · Aaron Chen', card.width / 2, 686);

    ctx.fillStyle = '#9A7B4F';
    ctx.font = '500 22px "PingFang SC", sans-serif';
    ctx.fillText(subTitle || '内容运营 · 视频运营 · AIGC 视觉设计', card.width / 2, 734);

    ctx.fillStyle = '#8F8D87';
    ctx.font = '400 16px "SF Mono", Menlo, monospace';
    const showUrl = text.length > 48 ? text.slice(0, 45) + '...' : text;
    ctx.fillText(showUrl, card.width / 2, 796);

    return card.toDataURL('image/png');
  }

  global.AaronQR = { drawToCanvas, exportCardPng };
})(window);
