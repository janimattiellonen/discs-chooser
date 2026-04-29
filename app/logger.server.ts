import { mkdirSync } from 'node:fs';
import path from 'node:path';

import pino from 'pino';
import prettyStream from 'pino-pretty';

const logsDir = path.resolve(process.cwd(), 'logs');
mkdirSync(logsDir, { recursive: true });

const isDev = process.env.NODE_ENV !== 'production';

const fileStream = pino.destination({
  dest: path.join(logsDir, 'server.log'),
  mkdir: true,
  sync: false,
});

const streams: pino.StreamEntry[] = [{ stream: fileStream }];

if (isDev) {
  streams.push({
    stream: prettyStream({
      colorize: true,
      translateTime: 'SYS:HH:MM:ss',
      ignore: 'pid,hostname',
    }),
  });
}

export const logger = pino(
  { level: process.env.LOG_LEVEL ?? 'info' },
  pino.multistream(streams),
);
