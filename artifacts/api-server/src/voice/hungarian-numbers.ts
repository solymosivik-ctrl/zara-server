
const SMALL = [
  "nulla", "egy", "kettő", "három", "négy",
  "öt", "hat", "hét", "nyolc", "kilenc",
];

const TEENS = [
  "tíz", "tizenegy", "tizenkettő", "tizenhárom",
  "tizennégy", "tizenöt", "tizenhat", "tizenhét",
  "tizennyolc", "tizenkilenc",
];

const TENS = [
  "", "", "húsz", "harminc", "negyven",
  "ötven", "hatvan", "hetven", "nyolcvan", "kilencven",
];

function underThousand(n: number): string {
  if (n < 10) return SMALL[n];
  if (n < 20) return TEENS[n - 10];

  if (n < 100) {
    const tens = Math.floor(n / 10);
    const ones = n % 10;

    if (tens === 2 && ones > 0) return `huszon${SMALL[ones]}`;
    if (ones === 0) return TENS[tens];

    return `${TENS[tens]}${SMALL[ones]}`;
  }

  const hundreds = Math.floor(n / 100);
  const rest = n % 100;

  const prefix = hundreds === 2
    ? "kétszáz"
    : hundreds === 1
      ? "száz"
      : `${SMALL[hundreds]}száz`;

  return rest === 0 ? prefix : `${prefix}${underThousand(rest)}`;
}

export function numberToHungarianWords(n: number): string {
  if (!Number.isSafeInteger(n) || n < 0 || n > 999999999) {
    return String(n);
  }

  if (n < 1000) return underThousand(n);

  const millions = Math.floor(n / 1000000);

  if (millions > 0) {
    const millionPart = millions === 1
      ? "egymillió"
      : `${numberToHungarianWords(millions)}millió`;

    const remainder = n % 1000000;

    return remainder === 0
      ? millionPart
      : `${millionPart}${numberToHungarianWords(remainder)}`;
  }

  const thousands = Math.floor(n / 1000);
  const rest = n % 1000;

  const thousandWords = underThousand(thousands).replace(/kettő$/, "két");
  const thousandPart = thousands === 1 ? "ezer" : `${thousandWords}ezer`;

  return rest === 0
    ? thousandPart
    : `${thousandPart}-${underThousand(rest)}`;
}

function normalizeLargeNumber(match: string): string {
  const digits = match.replace(/\s/g, "");
  const normalizedDigits = digits.replace(/^0+(?=\d)/, "");
  const value = Number(normalizedDigits);

  if (!Number.isSafeInteger(value) || value < 0) {
    return match;
  }

  if (value === 0) return "nulla";

  const groups: number[] = [];

  for (let i = normalizedDigits.length; i > 0; i -= 3) {
    groups.unshift(
      Number(normalizedDigits.slice(Math.max(0, i - 3), i)),
    );
  }

  const scales = [
    "",
    "ezer",
    "millió",
    "milliárd",
    "billió",
    "billiárd",
  ];

  const result: string[] = [];

  for (let i = 0; i < groups.length; i++) {
    const group = groups[i];

    if (group === 0) continue;

    const scaleIndex = groups.length - 1 - i;
    const scale = scales[scaleIndex];

    if (scale === undefined) return match;

    let words = numberToHungarianWords(group);

    if (scale === "ezer") {
      if (group === 1) {
        words = "";
      } else {
        words = words.replace(/kettő$/, "két");
      }

      result.push(`${words}ezer`);
    } else if (scale !== "") {
      if (group === 2) {
        words = "két";
      }

      result.push(`${words} ${scale}`);
    } else {
      result.push(words);
    }
  }

  return result.join(" ");
}

export function normalizeHungarianNumbers(text: string): string {
  return text.replace(/\d(?:[\d ]*\d)?/g, (match) => {
    if (match.includes(" ")) {
      return normalizeLargeNumber(match);
    }

    return numberToHungarianWords(Number(match));
  });
}
