"use strict";

const CLOCK_MODES = Object.freeze(["normal", "preview"]);

function requireFiniteNumber(value, label) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    throw new Error(`${label} must be a finite number.`);
  }
  return numeric;
}

class SimulationClock {
  constructor({ mode = "normal", sourceNow, startTimeMs, rate = 1 } = {}) {
    if (!CLOCK_MODES.includes(mode)) {
      throw new Error(`Unsupported simulation clock mode "${mode}".`);
    }
    if (typeof sourceNow !== "function") {
      throw new Error("Simulation clock requires an injected sourceNow function.");
    }

    const sourceMs = requireFiniteNumber(sourceNow(), "sourceNow result");
    const normalizedRate = requireFiniteNumber(rate, "rate");
    if (normalizedRate <= 0) {
      throw new Error("rate must be greater than zero.");
    }
    if (mode === "normal" && normalizedRate !== 1) {
      throw new Error("Normal simulation clock mode requires rate 1.");
    }

    this._mode = mode;
    this._sourceNow = sourceNow;
    this._rate = normalizedRate;
    this._sourceAnchorMs = sourceMs;
    this._simulatedAnchorMs = mode === "normal"
      ? sourceMs
      : requireFiniteNumber(startTimeMs, "startTimeMs");
    this._paused = false;
  }

  _readSourceMs() {
    return requireFiniteNumber(this._sourceNow(), "sourceNow result");
  }

  _resolveCurrentTimeMs(sourceMs) {
    if (this._paused) {
      return this._simulatedAnchorMs;
    }
    if (this._mode === "normal") {
      return sourceMs;
    }
    return this._simulatedAnchorMs + (sourceMs - this._sourceAnchorMs) * this._rate;
  }

  _reanchor(sourceMs, simulatedTimeMs) {
    this._sourceAnchorMs = sourceMs;
    this._simulatedAnchorMs = simulatedTimeMs;
  }

  getSnapshot() {
    const sourceMs = this._readSourceMs();
    return {
      mode: this._mode,
      currentTimeMs: this._resolveCurrentTimeMs(sourceMs),
      rate: this._rate,
      paused: this._paused,
    };
  }

  pause() {
    if (this._paused) {
      return this.getSnapshot();
    }
    const sourceMs = this._readSourceMs();
    this._reanchor(sourceMs, this._resolveCurrentTimeMs(sourceMs));
    this._paused = true;
    return this.getSnapshot();
  }

  resume() {
    if (!this._paused) {
      return this.getSnapshot();
    }
    const sourceMs = this._readSourceMs();
    if (this._mode === "normal") {
      this._simulatedAnchorMs = sourceMs;
    }
    this._sourceAnchorMs = sourceMs;
    this._paused = false;
    return this.getSnapshot();
  }

  setRate(rate) {
    if (this._mode !== "preview") {
      throw new Error("Rate changes are available only in preview mode.");
    }
    const normalizedRate = requireFiniteNumber(rate, "rate");
    if (normalizedRate <= 0) {
      throw new Error("rate must be greater than zero.");
    }
    const sourceMs = this._readSourceMs();
    this._reanchor(sourceMs, this._resolveCurrentTimeMs(sourceMs));
    this._rate = normalizedRate;
    return this.getSnapshot();
  }

  advanceBy(deltaMs) {
    if (this._mode !== "preview") {
      throw new Error("Manual advance is available only in preview mode.");
    }
    const normalizedDeltaMs = requireFiniteNumber(deltaMs, "deltaMs");
    if (normalizedDeltaMs < 0) {
      throw new Error("deltaMs must be zero or greater.");
    }
    const sourceMs = this._readSourceMs();
    const advancedTimeMs = this._resolveCurrentTimeMs(sourceMs) + normalizedDeltaMs;
    this._reanchor(sourceMs, advancedTimeMs);
    return this.getSnapshot();
  }
}

module.exports = {
  CLOCK_MODES,
  SimulationClock,
};
