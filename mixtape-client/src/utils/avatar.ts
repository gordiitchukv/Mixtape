export function avatarGradient(seed: string | null | undefined) {
  if (!seed) {
    // fallback, якщо раптом null
    return `radial-gradient(circle at 30% 20%, 
      hsl(220, 80%, 70%), 
      hsl(280, 80%, 55%)
    )`;
  }

  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0; // 32-bit int
  }

  const h1 = Math.abs(hash) % 360;
  const h2 = (h1 + 60) % 360;

  return `radial-gradient(circle at 30% 20%, 
    hsl(${h1}, 80%, 70%), 
    hsl(${h2}, 80%, 55%)
  )`;
}
