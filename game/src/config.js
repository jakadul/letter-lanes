// Fixed numbers of the alley: the stage everything is drawn on, the shape of a game, and the pin deck.

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 800;

export const FRAMES = 10;
export const PIN_COUNT = 10;
export const COACH_TIPS = 3;

// Pins are numbered like a real deck: pin 1 is the head pin nearest the bowler, 7 to 10 the back row.
// Index i in every pin array is pin i + 1. Rows are listed back row first, the order they are drawn in.
export const PIN_ROWS = [[6, 7, 8, 9], [3, 4, 5], [1, 2], [0]];

// The order a reader's eye crosses the deck: back row left to right, then forward to the head pin.
export const READING_ORDER = [6, 7, 8, 9, 3, 4, 5, 1, 2, 0];

// Which strike-word tier each rack comes from: ten frames, then the two bonus racks of the tenth.
export const RACK_TIERS = ['easy', 'easy', 'medium', 'easy', 'medium', 'hard', 'easy', 'medium', 'hard', 'medium', 'easy', 'easy'];

// Daily lane #1 is this date; each day after it racks a new lane for everyone.
export const DAILY_EPOCH_UTC = Date.UTC(2026, 11, 1);
