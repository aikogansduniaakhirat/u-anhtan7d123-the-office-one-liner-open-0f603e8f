import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type Criterion = 1 | 2 | 3 | 4 | 5;
type GuardName = 'singleLine' | 'notBlank' | 'length' | 'ascii' |
  'noDoubledSpace' | 'trimmed' | 'artifactPresent' | 'oneSentence' | 'bannedStock';
type JokeRecord = {
  text: string;
  artifact: string;
  guardCriteria: Record<GuardName, readonly Criterion[]>;
};

const ARTIFACT = 'calendar';
const joke: JokeRecord = {
  text: "They moved the fire drill on our calendar to save the budget meeting, so at least we know what we're willing to die for.",
  artifact: ARTIFACT,
  guardCriteria: {
    singleLine: [4, 5],
    notBlank: [1, 4],
    length: [4],
    ascii: [4, 5],
    noDoubledSpace: [4, 5],
    trimmed: [4],
    artifactPresent: [1],
    oneSentence: [2, 4, 5],
    bannedStock: [3],
  },
};

const text = joke.text;
const characters = [...text].length;
const bannedStock = /circl(?:e|ing) back|per my last email|think(?:ing)? outside the box|mondays? again|could have been an email/i;
/*
 * Judge criteria: 1 office grounding; 2 earned twist; 3 freshness;
 * 4 tightness; 5 spoken coworker voice.
 * singleLine -> 4,5: one uninterrupted spoken line.
 * notBlank -> 1,4: require actual entry content.
 * length -> 4: enforce the short-entry gate.
 * ascii -> 4,5: plain, portable punctuation without typographic crutches.
 * noDoubledSpace -> 4,5: clean, economical spacing.
 * trimmed -> 4: no padding at either end.
 * artifactPresent -> 1: keep the literal office calendar anchor.
 * oneSentence -> 2,4,5: one setup-to-payoff unit, no extra setup sentences.
 * bannedStock -> 3: reject familiar office punchline shortcuts.
 * byteEquality -> 4,5: preserve the validated wording exactly on disk.
 * These checks protect form; human drafting must supply the earned laugh.
 * Rejected draft: "Our stand-up ran so long I got to report what I did
 * yesterday and today." Its long-meeting exaggeration felt too familiar.
 */
const checks: Record<GuardName, boolean> = {
  singleLine: !/[\r\n\u2028\u2029]/.test(text),
  notBlank: text.trim().length > 0,
  length: characters >= 1 && characters <= 280,
  ascii: /^[\x20-\x7e]*$/.test(text),
  noDoubledSpace: !text.includes('  '),
  trimmed: text === text.trim(),
  artifactPresent: text.includes(joke.artifact),
  oneSentence: /^[^.!?]*[.!?]$/.test(text),
  bannedStock: !bannedStock.test(text),
};
for (const [name, passed] of Object.entries(checks)) {
  const guard = name as GuardName;
  assert.ok(passed, `guard failed: ${guard} (judge criteria ${joke.guardCriteria[guard].join(',')})`);
}
assert.ok(text.includes(ARTIFACT), 'guard failed: artifactPresent (judge criterion 1)');

const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outputDirectory, { recursive: true });
const outputPath = join(outputDirectory, 'entry.txt');
writeFileSync(outputPath, text, 'utf8');
const expectedBytes = Buffer.from(text, 'utf8');
const actualBytes = readFileSync(outputPath);
assert.ok(actualBytes.equals(expectedBytes), 'guard failed: byteEquality (judge criteria 4,5)');
console.log(`characters: ${characters}`);
console.log(`bytes: ${actualBytes.length}`);
console.log(text);
