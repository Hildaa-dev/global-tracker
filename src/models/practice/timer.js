const practiceNow = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function elapsed(d) {
  return Math.max(0, Math.floor((Number(d.activeMs) || 0) / 1000));
}

function timerText(secs) {
  return (
    Math.floor(secs / 60)
      .toString()
      .padStart(2, '0') +
    ':' +
    String(secs % 60).padStart(2, '0')
  );
}

export { elapsed, practiceNow, timerText };
