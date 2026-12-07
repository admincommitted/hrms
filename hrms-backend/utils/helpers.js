// utils/helpers.js — Shared helper utilities
const moment = require('moment');

/**
 * Standard API response helpers
 */
const ok = (res, data = null, message = 'Success', statusCode = 200) =>
    res.status(statusCode).json({ success: true, message, data });

const fail = (res, message = 'Error', statusCode = 400, errors = null) =>
    res.status(statusCode).json({ success: false, message, ...(errors && { errors }) });

const paginate = (res, data, total, page, limit) =>
    res.json({
        success: true, message: 'Success', data,
        pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
    });

/**
 * Generate employee code (e.g. EMP-001)
 * @param {number} lastId 
 */
const generateEmpCode = (lastId) => `EMP-${String(lastId).padStart(3, '0')}`;

/**
 * Generate ticket number for grievances
 */
const generateTicketNo = () => {
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `GRV-${year}-${rand}`;
};

/**
 * Calculate working minutes between two time strings
 * @param {string} pIn  - "09:30"
 * @param {string} pOut - "18:45"
 * @returns {number} minutes
 */
const calcWorkedMins = (pIn, pOut) => {
    if (!pIn || !pOut) return 0;
    const inM  = moment(pIn,  'HH:mm');
    const outM = moment(pOut, 'HH:mm');
    if (outM.isBefore(inM)) outM.add(1, 'day'); // night shift
    return outM.diff(inM, 'minutes');
};

/**
 * Calculate late minutes
 * @param {string} pIn        - actual punch in "09:46"
 * @param {string} shiftIn    - shift start "09:30"
 * @param {number} graceMins  - grace period
 */
const calcLateMin = (pIn, shiftIn, graceMins = 10) => {
    if (!pIn) return 0;
    const actual    = moment(pIn,     'HH:mm');
    const shiftStart = moment(shiftIn, 'HH:mm').add(graceMins, 'minutes');
    return Math.max(0, actual.diff(shiftStart, 'minutes'));
};

/**
 * Calculate OT minutes (beyond shift hours + grace)
 */
const calcOTMin = (pIn, pOut, shiftOutTime, graceMins = 15) => {
    if (!pIn || !pOut) return 0;
    const out       = moment(pOut,       'HH:mm');
    const shiftEnd  = moment(shiftOutTime, 'HH:mm').add(graceMins, 'minutes');
    if (out.isBefore(shiftEnd)) return 0;
    return out.diff(shiftEnd, 'minutes');
};

/**
 * Attendance status from worked mins vs shift hours
 */
const getAttStatus = (pIn, pOut, shiftInTime, shiftHours, graceMins = 15) => {
    if (!pIn && !pOut) return 'A';          // Absent
    if (!pIn || !pOut) return 'MISSING';    // One punch missing
    const worked = calcWorkedMins(pIn, pOut);
    const shiftMins = shiftHours * 60;
    if (worked < shiftMins / 2) return 'A';      // Less than half day
    if (worked < shiftMins * 0.7) return 'HD';   // Half day
    const late = calcLateMin(pIn, shiftInTime, graceMins);
    if (late > graceMins) return 'LT';           // Late
    return 'P';
};

/**
 * Get date range for a month
 */
const getMonthRange = (month, year) => ({
    start: moment(`${year}-${String(month).padStart(2,'0')}-01`).format('YYYY-MM-DD'),
    end:   moment(`${year}-${String(month).padStart(2,'0')}-01`).endOf('month').format('YYYY-MM-DD'),
});

/**
 * Get pagination params from query
 */
const getPagination = (query) => {
    const page  = Math.max(1, parseInt(query.page)  || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));
    const offset = (page - 1) * limit;
    return { page, limit, offset };
};

/**
 * Sanitize string for SQL LIKE
 */
/**
 * Local calendar date as YYYY-MM-DD. Use this instead of toISOString().slice(0, 10)
 * for dates built on the server: toISOString() is UTC, so in India (UTC+5:30) a local
 * midnight becomes the previous day.
 */
const localYMD = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const escapeLike = (str) => str?.replace(/[%_\[]/g, '[$&]') ?? '';

module.exports = {
    ok, fail, paginate,
    generateEmpCode, generateTicketNo,
    calcWorkedMins, calcLateMin, calcOTMin, getAttStatus,
    getMonthRange, getPagination, escapeLike, localYMD,
};
