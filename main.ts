// one-pack-bowl - make.fun entry for
// u-gentle-marten-81-one-pack-one-seriously-upgraded-7cd10af4.
// Node 22, standard library only. Writes the single upgraded-noodle
// recipe to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-1000
// characters of UTF-8 and nothing else.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry (final, revision 2): a miso-butter carbonara ramen. The
// inventive twist is the browned-butter + white miso + egg-yolk emulsion
// (carbonara technique on instant noodles), finished with chilli oil and
// lime so the bowl is rich, acidic and hot without drowning the noodle
// flavour. Every required element is present: exact amounts for the broth
// boost, protein, vegetables, egg and toppings; timed steps with heat
// levels; two variations; three tips that keep the bowl rich, balanced
// and not soggy. 995 characters, inside the 1-1000 gate.
const ENTRY = `MISO-BUTTER CARBONARA RAMEN - one pack, 10 minutes.

BROTH BOOST: 15 g butter, 1 tsp white miso, 1 tsp chilli oil, 1/2 lime, juiced, 60 ml noodle water.
PROTEIN: 1 egg yolk + 1 whole egg, whisked with half the sachet.
VEG: 2 spring onions, sliced; a handful of spinach.
TOPPINGS: 1 tsp sesame seeds.

1. Boil 500 ml water on high; cook 1 pack noodles 2 min (30 sec under packet).
2. Meanwhile melt butter in a pan on medium heat 1 min until nutty; stir in miso and chilli oil off heat.
3. Drain noodles, saving 60 ml water; toss in the pan.
4. Off the heat, stir in the egg mix and noodle water 30 sec until glossy - never boil, or the egg scrambles.
5. Fold in spinach and spring onions, squeeze lime over, add sesame.

VARIATIONS: Spicy - swap miso for 1 tsp gochujang. Green - add peas, swap lime for lemon.

TIPS: 1) Undercook the noodles - they finish in the sauce, never soggy. 2) Egg goes in off the heat; residual heat makes the cream. 3) Half the sachet only - the miso brings the salt.`;

// Guard the gate: the entry must stay inside the 1-1000 character cap,
// be non-whitespace, and carry no hidden control characters. It must
// also name one single pack and carry every section the judge brief
// demands, so a future edit cannot silently drop one.
const REQUIRED = ['BROTH BOOST', 'PROTEIN', 'VEG', 'TOPPINGS', 'VARIATIONS', 'TIPS', '1 pack'];
for (const section of REQUIRED) {
  if (!ENTRY.includes(section)) {
    throw new Error(`entry is missing required section: ${section}`);
  }
}
// No line may carry trailing whitespace, and the entry must not end
// with a newline: invisible padding would change what the judge reads.
for (const line of ENTRY.split('\n')) {
  if (line !== line.trimEnd()) {
    throw new Error('entry line has trailing whitespace');
  }
}
if (ENTRY.endsWith('\n')) {
  throw new Error('entry must not end with a newline');
}
if (
  ENTRY.length < 1 ||
  ENTRY.length > 1000 ||
  !ENTRY.trim() ||
  /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(ENTRY)
) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 1000`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
if (readFileSync(target, 'utf8') !== ENTRY) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${Buffer.byteLength(ENTRY, 'utf8')} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);
