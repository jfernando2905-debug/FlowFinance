const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function createPNG(size) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.writeUInt8(8, 8);
  ihdr.writeUInt8(6, 9);
  ihdr.writeUInt8(0, 10);
  ihdr.writeUInt8(0, 11);
  ihdr.writeUInt8(0, 12);

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const bufToCrc = Buffer.concat([typeBuf, data]);
    const crcVal = crc32(bufToCrc);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crcVal >>> 0, 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  function crc32(buf) {
    let crc = -1;
    for (let i = 0; i < buf.length; i++) {
      let byte = buf[i];
      crc ^= byte;
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
    }
    return crc ^ -1;
  }

  const rawData = Buffer.alloc(size * (size * 4 + 1));
  const center = size / 2;
  const walletRadius = size * 0.3;

  for (let y = 0; y < size; y++) {
    const scanlineOffset = y * (size * 4 + 1);
    rawData[scanlineOffset] = 0;

    for (let x = 0; x < size; x++) {
      const pxOffset = scanlineOffset + 1 + x * 4;

      const dx = x - center;
      const dy = y - center;

      let r = 79;
      let g = 70;
      let b = 229;
      let a = 255;

      const wx = Math.abs(dx);
      const wy = Math.abs(dy);
      if (wx < walletRadius && wy < walletRadius * 0.7) {
        r = 255;
        g = 255;
        b = 255;

        if (dx > walletRadius * 0.3 && Math.abs(dy) < walletRadius * 0.2) {
          r = 79;
          g = 70;
          b = 229;
        }
      }

      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const compressedData = zlib.deflateSync(rawData);
  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', compressedData);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

fs.writeFileSync(path.join(publicDir, 'icon-192.png'), createPNG(192));
fs.writeFileSync(path.join(publicDir, 'icon-512.png'), createPNG(512));
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), createPNG(180));

console.log('Successfully generated PWA icons in /public!');
