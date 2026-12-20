'use strict';
const Dasher = require('./engine.js');
const assert = require('assert');

const NOW = new Date(2026, 11, 18); // Fri 18 Dec 2026

function show(label, profile) {
  const r = Dasher.run(profile, NOW);
  console.log('\n=== ' + label + ' ===');
  console.log('days to Christmas:', r.daysLeft, '| pool:', r.poolSize);
  r.trace.forEach(t => { console.log('[' + t.agent + ']'); t.lines.forEach(l => console.log('  ' + l)); });
  r.picks.forEach((p, i) => console.log(`  pick ${i + 1}: ${p.gift.emoji} ${p.gift.name} $${p.gift.price} score ${p.total} parts`, p.parts));
  console.log('card:\n' + r.card);
  return r;
}

// 1. Tennis + coffee friend, $50, practical
let r = show('friend, tennis+coffee, $50 practical', {
  relationship: 'friend', age: 30, interests: ['tennis', 'coffee'], budget: 50, vibe: 'practical', avoid: []
});
assert.strictEqual(r.picks.length, 3, 'should return 3 picks');
assert.ok(r.picks[0].total >= r.picks[1].total && r.picks[1].total >= r.picks[2].total, 'picks sorted by score');
assert.ok(r.picks.every(p => p.gift.price <= 50 * 1.15), 'no pick over stretch budget');

// 2. Mum who likes plants + books, $80, sentimental, avoid scented
r = show('parent, plants+books, $80 sentimental, avoid scented', {
  relationship: 'parent', name: 'Mum', age: 58, interests: ['plants', 'books'], budget: 80, vibe: 'sentimental', avoid: ['scented']
});
assert.ok(r.picks.every(p => !p.gift.avoidTags.includes('scented')), 'scented gifts excluded');

// 3. Cat-obsessed partner, $40, funny, avoid alcohol+food
r = show('partner, cats+anime, $40 funny, avoid alcohol/food', {
  relationship: 'partner', age: 28, interests: ['cats', 'anime'], budget: 40, vibe: 'funny', avoid: ['alcohol', 'food']
});
assert.ok(r.picks.every(p => !p.gift.avoidTags.includes('alcohol') && !p.gift.avoidTags.includes('food')));

// 4. Kid, gaming, $30 — must not suggest wine/adult gifts
r = show('child, gaming, $30 funny', {
  relationship: 'child', age: 10, interests: ['gaming'], budget: 30, vibe: 'funny', avoid: []
});
assert.ok(r.picks.every(p => p.gift.ages[0] <= 10), 'age-appropriate picks only');

// 5. Tiny budget $12 — pool must not be empty, picks within stretch
r = show('colleague, coffee, $12 practical', {
  relationship: 'colleague', age: 35, interests: ['coffee'], budget: 12, vibe: 'practical', avoid: []
});
assert.ok(r.picks.length >= 1, 'at least one pick on tiny budget');

// 6. No interests given — broad mode still works
r = show('other, no interests, $60 cozy', {
  relationship: 'other', age: 40, interests: [], budget: 60, vibe: 'cozy', avoid: []
});
assert.strictEqual(r.picks.length, 3);

// 7. Wine lover with alcohol avoided — no wine gifts
r = show('friend, wine, $60 luxe, avoid alcohol', {
  relationship: 'friend', age: 33, interests: ['wine'], budget: 60, vibe: 'luxe', avoid: ['alcohol']
});
assert.ok(r.picks.every(p => !p.gift.avoidTags.includes('alcohol')));

// daysToChristmas sanity
assert.strictEqual(Dasher.daysToChristmas(new Date(2026, 11, 18)), 7);
assert.strictEqual(Dasher.daysToChristmas(new Date(2026, 11, 25)), 0);

console.log('\nALL TESTS PASSED');
