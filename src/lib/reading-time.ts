export function estimateReadingTime(body: string): number {
  const stripped = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$]+\$/g, ' ');
  const cjkChars = (stripped.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const latinWords = stripped
    .replace(/[\u4e00-\u9fff]/g, ' ')
    .split(/\s+/)
    .filter((w) => /[A-Za-z0-9]/.test(w)).length;
  const minutes = cjkChars / 400 + latinWords / 220;
  return Math.max(1, Math.ceil(minutes));
}
