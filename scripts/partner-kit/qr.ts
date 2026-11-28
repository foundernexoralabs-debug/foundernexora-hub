// The partner-kit QR code: made and read back here, shared by the kit renderer (render.mjs) and
// the tests (tests/unit/partners.test.ts) so both use the exact same code.
// Dark-on-white with the standard four-module quiet zone, so any phone camera reads it, and
// error correction level M (15%), enough to survive print and screen scaling.
import jsQR from 'jsqr';
import { PNG } from 'pngjs';
import QRCode from 'qrcode';

export const QR_OPTIONS = {
  errorCorrectionLevel: 'M',
  margin: 4,
  color: { dark: '#05070F', light: '#FFFFFF' },
} as const;

/** A PNG of the QR code for `url`, `width` pixels square. */
export function qrPng(url: string, width = 1024): Promise<Buffer> {
  return QRCode.toBuffer(url, { ...QR_OPTIONS, type: 'png', width });
}

/** An SVG of the QR code for `url`: scales to any size without blurring. */
export function qrSvg(url: string): Promise<string> {
  return QRCode.toString(url, { ...QR_OPTIONS, type: 'svg' });
}

/** The text of the first QR code found in a PNG, or null when none can be read. */
export function decodeQrPng(png: Buffer): string | null {
  const image = PNG.sync.read(png);
  const code = jsQR(new Uint8ClampedArray(image.data), image.width, image.height);
  return code ? code.data : null;
}
