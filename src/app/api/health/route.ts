import { NextResponse } from 'next/server';

import { HTTP_STATUS } from '@/config/constants';
import { env } from '@/config/env';

export const dynamic = 'force-static';

export async function GET() {
  const start = process.hrtime.bigint();
  const healthCheck = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: env.NODE_ENV,
    app: env.NEXT_PUBLIC_APP_NAME,
    version: process.env.npm_package_version || '0.1.0',
    services: {
      api: 'operational',
      web: 'operational',
    },
    checks: {
      memory: {
        status: 'operational',
        usageMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      },
      timezone: {
        status: 'operational',
        offset: new Date().getTimezoneOffset(),
      },
    },
  };

  const nanos = Number(process.hrtime.bigint() - start);
  const responseTimeMs = nanos / 1_000_000;

  return NextResponse.json(
    {
      ...healthCheck,
      responseTimeMs,
    },
    {
      status: HTTP_STATUS.OK,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
