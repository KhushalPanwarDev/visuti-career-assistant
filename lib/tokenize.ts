const STOP = new Set([
  "a", "an", "the", "is", "are", "was", "be", "to", "of", "and", "or", "for",
  "in", "on", "at", "by", "with", "from", "that", "this", "it", "do", "does",
  "did", "you", "your", "i", "we", "me", "my", "what", "how", "many", "get",
  "if", "can", "will", "about", "tell", "between", "does", "the", "me",
  "का", "के", "की", "है", "हैं", "में", "से", "को", "क्या", "और", "या", "यह", "हो",
]);

export function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .normalize("NFKC")
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((token) => /\p{L}/u.test(token) && token.length > 1 && !STOP.has(token));
}
