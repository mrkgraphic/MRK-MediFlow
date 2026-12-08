// ---------------------------------------------------------------------------
// MRK MediFlow — PWA icon generator (pure Node, no external dependencies).
// Rasterizes the brand gradient (dark green -> bright green) with a white
// medical cross, with supersampled anti-aliasing, and writes PNG icons.
//
// Usage: node scripts/generate-icons.mjs
// ---------------------------------------------------------------------------
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT = join(__dirname, '..', 'public', 'icons')

// Brand gradient stops (from the logo SVG).
const C0 = [0x06, 0x3d, 0x2c] // #063d2c (top-left)
const C1 = [0x38, 0xbd, 0x32] // #38bd32 (bottom-right)

const lerp = (a, b, t) => a + (b - a) * t
const mix = (a, b, t) => [
  Math.round(lerp(a[0], b[0], t)),
  Math.round(lerp(a[1], b[1], t)),
  Math.round(lerp(a[2], b[2], t)),
]

// Signed distance to a rounded box centered at (cx, cy) with half sizes
// (hw, hh) and corner radius r. Negative = inside.
function sdRoundBox(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - (hw - r)
  const qy = Math.abs(py - cy) - (hh - r)
  const ox = Math.max(qx, 0)
  const oy = Math.max(qy, 0)
  const outside = Math.hypot(ox, oy)
  const inside = Math.min(Math.max(qx, qy), 0)
  return outside + inside - r
}

// Rasterize one icon. Geometry is relative to icon size N.
function raster(N, { roundedBg, crossScale = 1 }) {
  const S = 3 // supersample factor (3x3 per pixel)
  const buf = Buffer.alloc(N * N * 4)
  const c = N / 2
  const bgR = roundedBg ? 0.22 * N : 0
  const arm = 0.34 * N * crossScale
  const hw = 0.16 * N * crossScale // half thickness
  const r = 0.10 * N * crossScale // cross corner radius

  let p = 0
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let rSum = 0
      let gSum = 0
      let bSum = 0
      for (let sy = 0; sy < S; sy++) {
        for (let sx = 0; sx < S; sx++) {
          const px = x + (sx + 0.5) / S
          const py = y + (sy + 0.5) / S
          // Background: diagonal brand gradient, clipped to rounded square.
          let col = null
          if (roundedBg) {
            if (sdRoundBox(px, py, c, c, N / 2, N / 2, bgR) < 0) {
              col = mix(C0, C1, (px + py) / (2 * N))
            }
          } else {
            col = mix(C0, C1, (px + py) / (2 * N))
          }
          if (col) {
            // White medical cross (union of vertical + horizontal rounded bars).
            const inV = sdRoundBox(px, py, c, c, hw, arm, r) < 0
            const inH = sdRoundBox(px, py, c, c, arm, hw, r) < 0
            if (inV || inH) col = [255, 255, 255]
          }
          if (col) {
            rSum += col[0]
            gSum += col[1]
            bSum += col[2]
          }
        }
      }
      const total = S * S
      buf[p++] = Math.round(rSum / total)
      buf[p++] = Math.round(gSum / total)
      buf[p++] = Math.round(bSum / total)
      buf[p++] = 255
    }
  }
  return buf
}

// --- Minimal PNG writer (RGBA, 8-bit) --------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([len, typeBuf, data, crc])
}

function png(width, height, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type: RGBA
  // raw: each row prefixed with filter byte 0
  const raw = Buffer.alloc((width * 4 + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4)
  }
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// --- Generate ---------------------------------------------------------------
mkdirSync(OUT, { recursive: true })

const targets = [
  { name: 'icon-192.png', size: 192, opts: { roundedBg: true } },
  { name: 'icon-512.png', size: 512, opts: { roundedBg: true } },
  { name: 'icon-maskable-512.png', size: 512, opts: { roundedBg: false, crossScale: 0.9 } },
  { name: 'apple-touch-icon.png', size: 180, opts: { roundedBg: false, crossScale: 0.8 } },
  { name: 'favicon-32.png', size: 32, opts: { roundedBg: true } },
  { name: 'favicon-16.png', size: 16, opts: { roundedBg: true } },
]

for (const t of targets) {
  const rgba = raster(t.size, t.opts)
  const file = join(OUT, t.name)
  writeFileSync(file, png(t.size, t.size, rgba))
  console.log(`  ✓ ${t.name} (${t.size}x${t.size})`)
}
console.log('Icons written to public/icons/')
