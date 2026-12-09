// utils/logger.js — Simple logger utility
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// backend/logs
const logDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'logs');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
}

const formatMessage = (level, message, meta) => {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level.toUpperCase()}] ${message} ${meta ? JSON.stringify(meta) : ''}`;
};

const writeLog = (level, message, meta) => {
    const logFile = path.join(logDir, `${new Date().toISOString().split('T')[0]}.log`);
    const logLine = formatMessage(level, message, meta) + '\n';
    
    fs.appendFileSync(logFile, logLine);
    
    // Also log to console in dev mode
    if (process.env.NODE_ENV !== 'production') {
        if (level === 'error') console.error(logLine.trim());
        else console.log(logLine.trim());
    }
};

export default {
    info: (msg, meta) => writeLog('info', msg, meta),
    error: (msg, meta) => writeLog('error', msg, meta),
    warn: (msg, meta) => writeLog('warn', msg, meta),
    debug: (msg, meta) => writeLog('debug', msg, meta),
};
