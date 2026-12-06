// Filtre de contenu : l'app est grand public (App Store, règle 1.1 et 1.2).
// On écarte automatiquement les repos à caractère sexuel, les outils de « déshabillage » IA,
// le piratage de comptes et le contournement de paiement.
const PATTERNS = [
  /\bnsfw\b/i, /\bporn/i, /\bhentai\b/i, /\bxxx\b/i, /\bonlyfans\b/i, /\bnud(e|ify|ity)\b/i,
  /\bundress/i, /\bdeep-?nude/i, /\bsex(ual|y)?\b/i, /\berotic/i, /\bfetish/i, /\bescort/i,
  /\bcsam\b/i, /\bloli\b/i, /\bgore\b/i,
  /\bcarding\b/i, /\bstealer\b/i, /\bransomware\b/i, /\bkeylogger\b/i, /\bddos(er)?\b/i, /\bbotnet\b/i,
  /\bphishing kit/i, /\bcrack(ed)? (license|keygen)/i, /\bkeygen\b/i,
];

export function isBlocked(meta) {
  const text = [meta.id, meta.desc, ...(meta.topics || [])].join(' ');
  return PATTERNS.some((re) => re.test(text));
}
