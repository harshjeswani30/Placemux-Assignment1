/**
 * Structured logger — PDF requires "Structured logging + error/exception tracker"
 * Outputs JSON-formatted logs with timestamp, level, and context.
 */

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  [key: string]: unknown;
}

function log(level: LogLevel, message: string, context?: Record<string, unknown>): void {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context,
  };
  const output = JSON.stringify(entry);
  if (level === 'error') {
    console.error(output);
  } else {
    console.log(output);
  }
}

export const logger = {
  info:  (message: string, ctx?: Record<string, unknown>) => log('info',  message, ctx),
  warn:  (message: string, ctx?: Record<string, unknown>) => log('warn',  message, ctx),
  error: (message: string, ctx?: Record<string, unknown>) => log('error', message, ctx),
  debug: (message: string, ctx?: Record<string, unknown>) => log('debug', message, ctx),
};
