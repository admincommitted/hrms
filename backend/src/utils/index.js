// Shared helpers of the modules:
//   helpers - answer helpers, attendance maths, dates (localYMD), paging
//   logger  - writes backend/logs/<day>.log
//   repo    - the table helper of the HR suite modules: table specs, demo JSON storage, role checks
export * as helpers from './helpers.js';
export { default as logger } from './logger.js';
export * as repo from './repo.js';
