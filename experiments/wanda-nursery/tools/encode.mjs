import { spawn } from 'node:child_process';
import { pipeline } from 'node:stream/promises';
import { once } from 'node:events';
import { copyFileSync } from 'node:fs';

export async function encode(page, seconds, file) {
  // Send the frames to the encoder in order. Only replace the last movie on success.
  const encoder = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      '30',
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-vf',
      'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '18',
      '-color_range',
      'tv',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_primaries',
      'bt709',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      '-an',
      '-metadata',
      'title=Wanda · Luna’s nursery',
      'dist/' + file,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  );
  await once(encoder, 'spawn');
  const closed = once(encoder, 'close');
  async function* frames() {
    for (let i = 0; i < seconds * 30; i++) {
      const frame = await page.evaluate((i) => window.take(i), i);
      yield Buffer.from(frame, 'base64');
    }
  }
  await pipeline(frames(), encoder.stdin);
  const [code] = await closed;
  if (code !== 0) throw new Error('Video encoding failed');
  copyFileSync('dist/' + file, 'site/' + file);
}
