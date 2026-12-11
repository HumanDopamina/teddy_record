/**
 * Genera imágenes PNG de ejemplo para el seed sin dependencias externas.
 * Uso: node scripts/generate-seed-images.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const SIZE = 800;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeBuffer = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePng(width, height, pixels) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // profundidad de bits
  ihdr[9] = 2; // color RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rowLength = width * 3 + 1;
  const raw = Buffer.alloc(rowLength * height);

  for (let y = 0; y < height; y += 1) {
    raw[y * rowLength] = 0; // filtro "None"
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = pixels(x, y, width, height);
      const offset = y * rowLength + 1 + x * 3;
      raw[offset] = clampByte(r);
      raw[offset + 1] = clampByte(g);
      raw[offset + 2] = clampByte(b);
    }
  }

  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function clampByte(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function mix(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function hslToRgb(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  let rgb;

  if (hue < 60) rgb = [c, x, 0];
  else if (hue < 120) rgb = [x, c, 0];
  else if (hue < 180) rgb = [0, c, x];
  else if (hue < 240) rgb = [0, x, c];
  else if (hue < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];

  return [(rgb[0] + m) * 255, (rgb[1] + m) * 255, (rgb[2] + m) * 255];
}

function fondo(x, y, width, height, desde, hasta) {
  const t = (x / width + y / height) / 2;
  return mix(desde, hasta, t);
}

function vinilo(hueShift) {
  return (x, y, width, height) => {
    const nx = x / width;
    const ny = y / height;
    const dx = nx - 0.5;
    const dy = ny - 0.5;
    const r = Math.hypot(dx, dy);
    const angulo = (Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2);

    let color = fondo(
      x,
      y,
      width,
      height,
      [24 + hueShift * 0.2, 22, 48],
      [8, 8, 16],
    );

    if (r < 0.405) {
      const surcos = Math.sin(r * 340) * 4 + Math.sin(r * 730) * 2;
      color = [18 + surcos, 18 + surcos, 24 + surcos];
      const brillo = Math.max(0, 1 - Math.abs(angulo - 0.15) * 6) * (r > 0.16 && r < 0.39 ? 1 : 0);
      color = mix(color, [90, 90, 110], brillo * 0.35);

      if (r < 0.12) {
        const etiqueta = hslToRgb(20 + hueShift + angulo * 40, 0.72, 0.56);
        color = mix(etiqueta, [240, 240, 240], r < 0.02 ? 0.9 : 0);
      }
    } else if (r < 0.415) {
      color = mix(color, [0, 0, 0], 0.5);
    }

    return color;
  };
}

function cd(hueShift) {
  return (x, y, width, height) => {
    const nx = x / width;
    const ny = y / height;
    const dx = nx - 0.5;
    const dy = ny - 0.5;
    const r = Math.hypot(dx, dy);
    const angulo = (Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2);

    let color = fondo(
      x,
      y,
      width,
      height,
      [18, 42, 58],
      [10, 16, 34],
    );

    if (r < 0.405) {
      const matiz = hueShift + angulo * 360 + r * 420;
      const irisado = hslToRgb(matiz, 0.62, 0.68);
      const plata = mix([205, 210, 220], irisado, 0.55);
      const surcos = Math.sin(r * 500) * 3;
      color = plata.map((c) => c + surcos);

      if (r < 0.075) {
        color = fondo(x, y, width, height, [18, 42, 58], [10, 16, 34]);
      } else if (r < 0.13) {
        color = mix([235, 238, 242], irisado, 0.35);
      }
    } else if (r < 0.415) {
      color = mix(color, [0, 0, 0], 0.5);
    }

    return color;
  };
}

function camiseta(hueShift) {
  return (x, y, width, height) => {
    const nx = x / width;
    const ny = y / height;

    let color = fondo(
      x,
      y,
      width,
      height,
      [62 + hueShift * 0.1, 32, 58],
      [22, 14, 28],
    );

    const cuerpo = nx > 0.29 && nx < 0.71 && ny > 0.32 && ny < 0.87;
    const hombroIzq = nx > 0.17 && nx < 0.36 && ny > 0.29 && ny < 0.49;
    const hombroDer = nx > 0.64 && nx < 0.83 && ny > 0.29 && ny < 0.49;
    const cuello = ((nx - 0.5) / 0.085) ** 2 + ((ny - 0.32) / 0.055) ** 2 < 1;

    if ((cuerpo || hombroIzq || hombroDer) && !cuello) {
      const sombra = 0.86 + (1 - nx) * 0.08;
      color = [236 * sombra, 238 * sombra, 242 * sombra];

      if (ny > 0.55 && ny < 0.68 && nx > 0.33 && nx < 0.67) {
        color = hslToRgb(hueShift + 12, 0.7, 0.5);
      }

      if (Math.hypot(nx - 0.5, ny - 0.45) < 0.075) {
        color = hslToRgb(hueShift + 300, 0.6, 0.24);
      }
    }

    return color;
  };
}

function accesorio(hueShift) {
  return (x, y, width, height) => {
    const nx = x / width;
    const ny = y / height;

    let color = fondo(
      x,
      y,
      width,
      height,
      [22, 54, 62],
      [10, 22, 34],
    );

    // Mango de la escobilla.
    if (nx > 0.3 && nx < 0.7 && ny > 0.28 && ny < 0.47) {
      const borde =
        nx < 0.32 || nx > 0.68 || ny < 0.3 || ny > 0.45 ? 0.6 : 1;
      const base = hslToRgb(hueShift + 190, 0.28, 0.72 * borde);
      color = base;
    }

    // Cerdas.
    if (nx > 0.3 && nx < 0.7 && ny >= 0.47 && ny < 0.67) {
      const franja = Math.floor((nx - 0.3) * 70) % 2 === 0;
      if (franja) {
        const t = (ny - 0.47) / 0.2;
        color = mix([220, 228, 235], [120, 140, 160], t);
      }
    }

    // Disco de vinilo detrás.
    const dx = nx - 0.5;
    const dy = ny - 0.5;
    const r = Math.hypot(dx, dy);
    if (r < 0.46 && (r > 0.405 || r < 0.12) && (nx < 0.29 || nx > 0.71 || ny > 0.7)) {
      color = mix(color, [12, 12, 18], 0.75);
    }

    return color;
  };
}

const salida = join(process.cwd(), "public", "images", "seed");
mkdirSync(salida, { recursive: true });

const imagenes = [
  ["vinilo.png", vinilo(0)],
  ["vinilo-2.png", vinilo(35)],
  ["cd.png", cd(0)],
  ["cd-2.png", cd(60)],
  ["merch.png", camiseta(0)],
  ["accesorio.png", accesorio(0)],
];

for (const [nombre, render] of imagenes) {
  const png = encodePng(SIZE, SIZE, render);
  writeFileSync(join(salida, nombre), png);
  console.log(`Imagen generada: ${nombre} (${(png.length / 1024).toFixed(1)} KB)`);
}
