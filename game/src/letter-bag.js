// Letters as a bag: counting them, checking a word against them, and taking a word back out.

const CODE_A = 97;

/** How many of each letter a-z the letters hold. */
export function letterCounts(letters) {
  const counts = new Uint8Array(26);
  for (const ch of letters) counts[ch.charCodeAt(0) - CODE_A]++;
  return counts;
}

/** One bit per distinct letter: a quick first test before counting. */
export function letterMask(letters) {
  let mask = 0;
  for (const ch of letters) mask |= 1 << (ch.charCodeAt(0) - CODE_A);
  return mask;
}

/** True when every letter of the word is in the bag, repeats counted. */
export function canSpell(word, counts) {
  const used = new Uint8Array(26);
  for (let i = 0; i < word.length; i++) {
    const k = word.charCodeAt(i) - CODE_A;
    if (++used[k] > counts[k]) return false;
  }
  return true;
}

/** The letters in alphabetical order: the key every anagram of them shares. */
export function anagramKey(letters) {
  return Array.from(letters).sort().join('');
}

/** The letters left once the word is taken out (the word must be spellable from them). */
export function takeOut(letters, word) {
  const left = Array.from(letters);
  for (const ch of word) left.splice(left.indexOf(ch), 1);
  return left;
}
