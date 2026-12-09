// Class strings shared by the settings sections and their side panels (cards, field labels, inputs, tick boxes).
// They draw exactly what the old inline styles drew inside the HR shell (where shell.css / index.css also apply).

/** The short fade every section starts with (index.css fadeIn). */
export const FADE_IN = 'tw:[animation:fadeIn_0.3s_ease]';

/** A white section card. */
export const CARD = 'tw:p-[24px] tw:border tw:border-solid tw:border-line tw:rounded-card tw:bg-white tw:[box-shadow:0_4px_6px_-1px_rgba(0,0,0,0.05)]';

/** A card title with a line under it. */
export const CARD_TITLE = 'tw:mb-[16px] tw:pt-0 tw:pb-[12px] tw:px-0 tw:[border-bottom:1px_solid_#f1f5f9] tw:text-[15px] tw:font-medium';

/** The small label above a field. */
export const FIELD_LABEL = 'tw:block tw:text-[12px]';

/** A 38 px text box / drop-down (its border and corners come from the HR shell rules). */
export const FIELD_INPUT = 'tw:w-full tw:py-[10px] tw:px-[12px] tw:text-[13px] tw:font-medium tw:outline-none';

/** A tick box with its text. */
export const CHECK_LABEL = 'tw:flex tw:cursor-pointer tw:items-center tw:gap-[10px]';
export const CHECK_BOX = 'tw:w-[16px] tw:h-[16px]';
