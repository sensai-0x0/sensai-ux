/** Deterministic detectors for claims that need evidence. Conservative by design. */

const DIGIT = /\d/;
const NUMBER_WORD = new RegExp(
  `\\b(${[
    "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
    "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "hundred", "thousand",
    "million", "half", "majority", "most", "percent", "dozens?",
  ].join("|")})\\b`,
  "i",
);
const QUOTE = /["“][^"”]{2,}["”]|‘[^’]{2,}’|(?:^|\s)'[^']{2,}'(?=[\s.,;:!?]|$)|^\s*>/;
const REPORTED_SPEECH = /\b(said|says|told|tells|reported|mentioned|complained|stated|explained)\b/i;

export const hasNumber = (s: string): boolean => DIGIT.test(s) || NUMBER_WORD.test(s);
export const hasQuote = (s: string): boolean => QUOTE.test(s);
export const hasReportedSpeech = (s: string): boolean => REPORTED_SPEECH.test(s);
