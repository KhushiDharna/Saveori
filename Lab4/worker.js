"use strict";

/* =========================================
   SAVEORI FIELD COMPANION - R277
   Web Worker: background analysis

   Receives from app.js:
     { type: "analyze", id, values: number[], windowSize }
     { type: "cancel" }

   Sends back:
     { type: "progress", id, percent, processed }
     { type: "complete", id, duration, count, average,
       maximum, minimum, movingAverage }
     { type: "cancelled", id }
     { type: "error", id, message }
========================================= */

// Records processed before yielding, so a "cancel" message can arrive.
const CHUNK_SIZE = 500;
const DEFAULT_WINDOW = 5;

let activeJob = null;

self.addEventListener("message", (event) => {
  const message = event.data || {};

  if (message.type === "analyze") {
    // A new request replaces any analysis still running.
    if (activeJob) activeJob.cancelled = true;
    startAnalysis(message);
    return;
  }

  if (message.type === "cancel") {
    if (activeJob) {
      activeJob.cancelled = true;
    }
    return;
  }

  self.postMessage({
    type: "error",
    id: message.id ?? null,
    message: `Unknown worker message type: ${message.type}`
  });
});

function startAnalysis({ id, values, windowSize }) {
  if (!Array.isArray(values) || values.length === 0) {
    self.postMessage({
      type: "error",
      id,
      message: "No observations were provided for analysis."
    });
    return;
  }

  const size = Number.isInteger(windowSize) && windowSize > 0
    ? windowSize
    : DEFAULT_WINDOW;

  const job = {
    id,
    values: values.map((value) => Number(value) || 0),
    windowSize: size,
    index: 0,
    windowSum: 0,
    total: 0,
    maximum: -Infinity,
    minimum: Infinity,
    movingAverage: new Array(values.length),
    start: performance.now(),
    cancelled: false
  };

  activeJob = job;
  processChunk(job);
}

function processChunk(job) {
  if (job.cancelled) {
    finishCancelled(job);
    return;
  }

  try {
    const { values, windowSize, movingAverage } = job;
    const end = Math.min(job.index + CHUNK_SIZE, values.length);

    for (let i = job.index; i < end; i++) {
      const value = values[i];

      job.total += value;
      if (value > job.maximum) job.maximum = value;
      if (value < job.minimum) job.minimum = value;

      // Running sum gives an O(n) rolling mean over the last windowSize values.
      job.windowSum += value;
      if (i >= windowSize) job.windowSum -= values[i - windowSize];

      movingAverage[i] = job.windowSum / Math.min(i + 1, windowSize);
    }

    job.index = end;

    self.postMessage({
      type: "progress",
      id: job.id,
      percent: Math.round((end / values.length) * 100),
      processed: end
    });

    if (end < values.length) {
      // Yield to the event loop so cancel messages are handled.
      setTimeout(() => processChunk(job), 0);
      return;
    }

    finishComplete(job);
  } catch (error) {
    if (activeJob === job) activeJob = null;

    self.postMessage({
      type: "error",
      id: job.id,
      message: `Analysis failed: ${error.message}`
    });
  }
}

function finishComplete(job) {
  if (activeJob === job) activeJob = null;

  const count = job.values.length;

  self.postMessage({
    type: "complete",
    id: job.id,
    duration: performance.now() - job.start,
    count,
    average: job.total / count,
    maximum: job.maximum,
    minimum: job.minimum,
    movingAverage: job.movingAverage
  });
}

function finishCancelled(job) {
  // Only report cancellation for the job the user is waiting on.
  if (activeJob !== job) return;

  activeJob = null;
  self.postMessage({ type: "cancelled", id: job.id });
}
