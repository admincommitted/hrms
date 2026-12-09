// Shared bits of Engage (feed, praise, polls).
import { getUser } from '../../../../auth';

export const REACTS = [['like', '👍', 'Like'], ['clap', '👏', 'Applause'], ['heart', '❤️', 'Love'], ['celebrate', '🎉', 'Celebrate']];
export const BADGE_TONE = {
    'Team player': ['#1570ef', '#eff8ff', '🤝'], 'Customer hero': ['#c11574', '#fdf2fa', '🦸'], 'Problem solver': ['#7a5af8', '#f4f3ff', '🧩'],
    'Extra mile': ['#dc6803', '#fffaeb', '🚀'], Leadership: ['#0e9384', '#f0fdf9', '🧭'], Innovation: ['#6172f3', '#eef4ff', '💡'], 'Thank you': ['#039855', '#ecfdf3', '🙏'],
};
export const CAT = {
    GENERAL: ['General', 'blue'], POLICY: ['Policy', 'violet'], EVENT: ['Event', 'orange'], URGENT: ['Urgent', 'red'], HOLIDAY: ['Holiday', 'green'],
};
export const FILTERS = [['all', 'All'], ['ANNOUNCEMENT', 'Announcements'], ['PRAISE', 'Praise'], ['POLL', 'Polls'], ['POST', 'Posts']];
export const isHrRole = () => ['HR', 'SUPERADMIN', 'ADMIN'].includes(String(getUser()?.role || '').toUpperCase());
