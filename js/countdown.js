export function formatCountdown(unlockTimestamp) {
  const remaining = Math.max(0, Date.parse(unlockTimestamp) - Date.now());
  const totalSeconds = Math.floor(remaining / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function pad(value) {
  return String(value).padStart(2, "0");
}
