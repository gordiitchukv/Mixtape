export function formatDuration(ms: number) {
  if (!ms || ms <= 0) return "0 с";

  const totalSeconds = Math.floor(ms / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts: string[] = [];

  if (hours > 0) parts.push(`${hours} год`);
  if (minutes > 0) parts.push(`${minutes} хв`);
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds} с`);

  return parts.join(" ");
}
