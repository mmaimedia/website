/** A demo with no win or lose stops after this long, counted from the player's first input. */
export const CAP_MS = 25_000;

/** Calls `done` after `ms` of play. `start` (every input may call it) begins the count; time paused is not counted. */
export function cap(done: () => void, ms = CAP_MS) {
  let left = ms;
  let on = false;
  let paused = false;
  let since = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const run = () => {
    since = Date.now();
    timer = setTimeout(() => {
      timer = undefined;
      done();
    }, left);
  };
  const halt = () => {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    left -= Date.now() - since;
  };
  return {
    start() {
      if (on) return;
      on = true;
      if (!paused) run();
    },
    pause() {
      paused = true;
      halt();
    },
    resume() {
      if (!paused) return;
      paused = false;
      if (on && left > 0) run();
    },
    /** Forget the play so far: the next input starts a new count. */
    reset() {
      halt();
      on = false;
      left = ms;
    },
  };
}
