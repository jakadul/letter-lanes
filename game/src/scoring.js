// Tenpin scoring by the real rules: a strike scores 10 plus your next two balls, a spare 10 plus your next one,
// and the tenth frame grants the bonus balls a strike or spare has earned.

import { FRAMES } from './config.js';

const mark = (pins) => (pins === 0 ? '-' : String(pins));

/** The marks a scoreboard prints for one frame's balls. */
export function frameMarks(balls, tenth) {
  if (!tenth) {
    if (balls[0] === 10) return ['X'];
    const marks = balls.map(mark);
    if (balls.length === 2 && balls[0] + balls[1] === 10) marks[1] = '/';
    return marks;
  }
  const marks = [];
  let rackStart = 0; // index of the ball that last faced a full rack
  balls.forEach((pins, i) => {
    const onFullRack = i === rackStart;
    if (onFullRack && pins === 10) {
      marks.push('X');
      rackStart = i + 1;
    } else if (!onFullRack && balls[i - 1] + pins === 10) {
      marks.push('/');
      rackStart = i + 1;
    } else {
      marks.push(mark(pins));
    }
  });
  return marks;
}

/**
 * Score a bowler's frames (each an array of pins per ball). Returns one entry per frame with its marks
 * and the running total, or null while a strike or spare still waits for its bonus balls.
 */
export function scoreGame(frames) {
  const balls = frames.flat();
  let ballIndex = 0;
  let running = 0;
  let waiting = false;
  return frames.map((frame, f) => {
    const tenth = f === FRAMES - 1;
    let frameScore = null;
    if (!tenth) {
      if (frame[0] === 10) {
        if (ballIndex + 2 < balls.length) frameScore = 10 + balls[ballIndex + 1] + balls[ballIndex + 2];
      } else if (frame.length === 2 && frame[0] + frame[1] === 10) {
        if (ballIndex + 2 < balls.length) frameScore = 10 + balls[ballIndex + 2];
      } else if (frame.length === 2) {
        frameScore = frame[0] + frame[1];
      }
    } else if (frame.length === 3 || (frame.length === 2 && frame[0] + frame[1] < 10)) {
      frameScore = frame.reduce((sum, pins) => sum + pins, 0);
    }
    ballIndex += frame.length;
    if (frameScore === null) waiting = true;
    if (!waiting) running += frameScore;
    return { marks: frameMarks(frame, tenth), total: waiting ? null : running };
  });
}

/** The final (or best known) total of a scored game. */
export function knownTotal(scored) {
  for (let i = scored.length - 1; i >= 0; i--) if (scored[i].total !== null) return scored[i].total;
  return 0;
}
