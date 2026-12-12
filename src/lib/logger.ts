type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  timestamp: string;
}

const isProduction = process.env.NODE_ENV === 'production';

function formatLog(level: LogLevel, message: string, context?: Record<string, unknown>): LogEntry {
  return {
    level,
    message,
    context,
    timestamp: new Date().toISOString(),
  };
}

export const logger = {
  debug(message: string, context?: Record<string, unknown>) {
    if (!isProduction) {
      console.debug(`[DEBUG] ${message}`, context || '');
    }
  },
  info(message: string, context?: Record<string, unknown>) {
    console.info(`[INFO] ${message}`, context || '');
  },
  warn(message: string, context?: Record<string, unknown>) {
    console.warn(`[WARN] ${message}`, context || '');
  },
  error(message: string, error?: Error | unknown, context?: Record<string, unknown>) {
    const errorDetails = error instanceof Error ? { error: error.message, stack: error.stack } : { error };
    console.error(`[ERROR] ${message}`, { ...errorDetails, ...context });
  },
};
