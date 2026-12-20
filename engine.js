/*
 * Dasher — a tiny multi-agent gift finder.
 * Engine: recipient profiler -> constraint checker -> brainstormer -> critic -> card writer.
 * Pure client-side, zero dependencies, works offline. UMD so it runs in the
 * browser (window.Dasher) and in Node (require) for tests.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Dasher = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var INTERESTS = [
    'coffee', 'tea', 'cooking', 'baking', 'books', 'music', 'gaming', 'tech',
    'fitness', 'running', 'tennis', 'art', 'photography', 'plants', 'cats',
    'dogs', 'travel', 'wine', 'skincare', 'fashion', 'movies', 'board games',
    'puzzles', 'writing', 'yoga', 'camping', 'crafts', 'anime'
  ];

  var VIBES = ['practical', 'funny', 'luxe', 'sentimental', 'cozy', 'techy'];

  // price = typical USD. ages: [min, max]. rarity 1 (common) .. 3 (original).
  // avoidTags: categories some givers must exclude (alcohol, food, scented, experiences).
  var GIFTS = [
    // coffee & tea
    { name: 'Single-origin coffee beans, 250g', emoji: '☕', price: 22, tags: ['coffee', 'cooking'], ages: [18, 99], vibes: ['cozy', 'practical'], rarity: 1, avoidTags: ['food'], blurb: 'A rotating-roaster bag they would never buy themselves.' },
    { name: 'Electric gooseneck kettle', emoji: '🫖', price: 59, tags: ['coffee', 'tea', 'cooking'], ages: [18, 99], vibes: ['practical', 'techy'], rarity: 2, avoidTags: [], blurb: 'Precise pours for pour-over and delicate teas.' },
    { name: 'Ceramic matcha set with whisk', emoji: '🍵', price: 38, tags: ['tea', 'crafts'], ages: [16, 99], vibes: ['cozy', 'sentimental'], rarity: 2, avoidTags: [], blurb: 'A slow morning ritual in a box.' },
    { name: 'Insulated travel tumbler', emoji: '🥤', price: 28, tags: ['coffee', 'tea', 'travel', 'running'], ages: [14, 99], vibes: ['practical'], rarity: 1, avoidTags: [], blurb: 'Keeps drinks hot for the whole commute.' },
    // cooking & baking
    { name: 'Japanese chef knife', emoji: '🔪', price: 85, tags: ['cooking'], ages: [20, 99], vibes: ['practical', 'luxe'], rarity: 2, avoidTags: [], blurb: 'The one upgrade every home cook feels daily.' },
    { name: 'Cast-iron skillet', emoji: '🍳', price: 35, tags: ['cooking', 'camping'], ages: [20, 99], vibes: ['practical', 'cozy'], rarity: 1, avoidTags: [], blurb: 'Sears, bakes, lasts forever.' },
    { name: 'Sourdough starter kit', emoji: '🍞', price: 32, tags: ['baking', 'cooking'], ages: [16, 99], vibes: ['cozy', 'funny'], rarity: 2, avoidTags: [], blurb: 'Jar, scale, banneton — and a new pet to feed.' },
    { name: 'Spice atlas gift box', emoji: '🧂', price: 45, tags: ['cooking', 'travel'], ages: [18, 99], vibes: ['cozy'], rarity: 2, avoidTags: ['food'], blurb: 'Twelve regional blends with recipe cards.' },
    { name: 'Digital kitchen scale', emoji: '⚖️', price: 24, tags: ['baking', 'cooking', 'fitness'], ages: [16, 99], vibes: ['practical', 'techy'], rarity: 1, avoidTags: [], blurb: 'Baking stops being guesswork.' },
    // books & writing
    { name: 'A beautiful hardcover novel', emoji: '📚', price: 28, tags: ['books'], ages: [14, 99], vibes: ['sentimental', 'cozy'], rarity: 1, avoidTags: [], blurb: 'The edition worth keeping on the shelf.' },
    { name: 'Fountain pen', emoji: '🖋️', price: 45, tags: ['writing', 'books', 'crafts'], ages: [16, 99], vibes: ['sentimental', 'luxe'], rarity: 2, avoidTags: [], blurb: 'Makes every note feel deliberate.' },
    { name: 'Leather-bound journal', emoji: '📓', price: 34, tags: ['writing', 'travel'], ages: [14, 99], vibes: ['sentimental', 'cozy'], rarity: 1, avoidTags: [], blurb: 'For the thoughts that deserve better paper.' },
    { name: 'Bookshop gift card + your top-3 list', emoji: '🔖', price: 40, tags: ['books'], ages: [12, 99], vibes: ['sentimental', 'practical'], rarity: 2, avoidTags: [], blurb: 'Your handwriting turns a voucher into a recommendation.' },
    // music & movies
    { name: 'Vinyl record of a beloved album', emoji: '🎵', price: 32, tags: ['music'], ages: [14, 99], vibes: ['sentimental', 'cozy'], rarity: 1, avoidTags: [], blurb: 'Nostalgia you can drop a needle on.' },
    { name: 'Bluetooth speaker, pocket size', emoji: '🔊', price: 49, tags: ['music', 'tech', 'travel', 'camping'], ages: [14, 99], vibes: ['practical', 'techy'], rarity: 1, avoidTags: [], blurb: 'Room-filling sound, jacket-pocket size.' },
    { name: 'Noise-cancelling earbuds', emoji: '🎧', price: 79, tags: ['music', 'tech', 'travel', 'fitness'], ages: [14, 99], vibes: ['practical', 'techy'], rarity: 1, avoidTags: [], blurb: 'Silence on demand, anywhere.' },
    { name: 'Concert or cinema tickets for two', emoji: '🎟️', price: 60, tags: ['music', 'movies'], ages: [14, 99], vibes: ['sentimental'], rarity: 2, avoidTags: ['experiences'], blurb: 'An evening out beats another object.' },
    { name: 'Film camera, point-and-shoot', emoji: '📷', price: 95, tags: ['photography', 'travel', 'movies'], ages: [16, 99], vibes: ['sentimental', 'techy'], rarity: 3, avoidTags: [], blurb: '36 frames of deliberate nostalgia.' },
    // gaming & tech
    { name: 'Indie game gift card', emoji: '🎮', price: 30, tags: ['gaming', 'tech'], ages: [10, 60], vibes: ['funny', 'practical'], rarity: 1, avoidTags: [], blurb: 'Let them pick from their wishlist.' },
    { name: 'Mechanical keyboard', emoji: '⌨️', price: 89, tags: ['tech', 'gaming', 'writing'], ages: [14, 99], vibes: ['techy', 'practical'], rarity: 2, avoidTags: [], blurb: 'Thock. Every keystroke, upgraded.' },
    { name: 'Retro handheld console', emoji: '🕹️', price: 65, tags: ['gaming', 'tech'], ages: [12, 60], vibes: ['funny', 'sentimental'], rarity: 2, avoidTags: [], blurb: 'A thousand childhood games in a pocket.' },
    { name: 'Smart home light strip', emoji: '💡', price: 39, tags: ['tech', 'gaming', 'movies'], ages: [14, 99], vibes: ['techy', 'funny'], rarity: 1, avoidTags: [], blurb: 'Instant mood, voice-controlled.' },
    { name: 'E-reader', emoji: '📖', price: 99, tags: ['books', 'tech', 'travel'], ages: [14, 99], vibes: ['practical', 'techy'], rarity: 1, avoidTags: [], blurb: 'A library that weighs less than one book.' },
    { name: 'Desk cable organizer kit', emoji: '🔌', price: 25, tags: ['tech'], ages: [16, 99], vibes: ['practical'], rarity: 2, avoidTags: [], blurb: 'The unglamorous gift every desk secretly needs.' },
    // fitness, running, tennis, yoga
    { name: 'Foam roller + massage ball set', emoji: '🧘', price: 29, tags: ['fitness', 'running', 'yoga', 'tennis'], ages: [14, 99], vibes: ['practical'], rarity: 1, avoidTags: [], blurb: 'Recovery gear athletes actually use.' },
    { name: 'Running belt with bottle', emoji: '🏃', price: 26, tags: ['running', 'fitness'], ages: [14, 99], vibes: ['practical'], rarity: 1, avoidTags: [], blurb: 'Keys, phone, water — nothing bouncing.' },
    { name: 'Tennis overgrips + premium balls', emoji: '🎾', price: 24, tags: ['tennis', 'fitness'], ages: [10, 99], vibes: ['practical'], rarity: 2, avoidTags: [], blurb: 'Fresh grip, fresh balls, better Sunday.' },
    { name: 'Court booking credit', emoji: '🏟️', price: 50, tags: ['tennis', 'fitness'], ages: [10, 99], vibes: ['sentimental', 'practical'], rarity: 3, avoidTags: ['experiences'], blurb: 'You, them, and a court already paid for.' },
    { name: 'Cork yoga mat', emoji: '🧎', price: 55, tags: ['yoga', 'fitness'], ages: [14, 99], vibes: ['cozy', 'practical'], rarity: 2, avoidTags: [], blurb: 'Grip that improves as you sweat.' },
    { name: 'Resistance bands set', emoji: '💪', price: 22, tags: ['fitness', 'yoga', 'tennis'], ages: [14, 99], vibes: ['practical'], rarity: 1, avoidTags: [], blurb: 'A gym that fits in a drawer.' },
    { name: 'Race entry, 10K fun run', emoji: '🏅', price: 45, tags: ['running', 'fitness'], ages: [16, 70], vibes: ['sentimental', 'funny'], rarity: 3, avoidTags: ['experiences'], blurb: 'A goal, a medal, and brunch after.' },
    // art, photography, crafts
    { name: 'Watercolour travel set', emoji: '🎨', price: 36, tags: ['art', 'travel', 'crafts'], ages: [10, 99], vibes: ['cozy', 'sentimental'], rarity: 2, avoidTags: [], blurb: 'Paint the trip instead of photographing it.' },
    { name: 'Instant camera + film pack', emoji: '📸', price: 85, tags: ['photography', 'travel'], ages: [12, 99], vibes: ['funny', 'sentimental'], rarity: 1, avoidTags: [], blurb: 'Prints in hand before the moment cools.' },
    { name: 'Embroidery starter kit', emoji: '🧵', price: 27, tags: ['crafts', 'art'], ages: [12, 99], vibes: ['cozy'], rarity: 2, avoidTags: [], blurb: 'Slow, satisfying, screen-free evenings.' },
    { name: 'Sketchbook + fineliner set', emoji: '✏️', price: 23, tags: ['art', 'writing'], ages: [10, 99], vibes: ['practical', 'cozy'], rarity: 1, avoidTags: [], blurb: 'For doodles that turn into drawings.' },
    { name: 'LEGO botanical set', emoji: '🧱', price: 50, tags: ['crafts', 'plants', 'puzzles'], ages: [12, 99], vibes: ['funny', 'cozy'], rarity: 2, avoidTags: [], blurb: 'A plant they cannot kill, built by hand.' },
    // plants & pets
    { name: 'Monstera in a ceramic pot', emoji: '🪴', price: 35, tags: ['plants'], ages: [16, 99], vibes: ['cozy', 'sentimental'], rarity: 1, avoidTags: [], blurb: 'Instant jungle energy for a corner.' },
    { name: 'Herb garden windowsill kit', emoji: '🌿', price: 30, tags: ['plants', 'cooking'], ages: [16, 99], vibes: ['practical', 'cozy'], rarity: 2, avoidTags: [], blurb: 'Basil, mint and thyme within arm’s reach.' },
    { name: 'Cat window hammock', emoji: '🐱', price: 28, tags: ['cats'], ages: [16, 99], vibes: ['funny', 'cozy'], rarity: 2, avoidTags: [], blurb: 'Sunbathing with a view, cat-approved.' },
    { name: 'Interactive cat toy set', emoji: '🧶', price: 21, tags: ['cats'], ages: [16, 99], vibes: ['funny'], rarity: 1, avoidTags: [], blurb: 'Ten minutes of chaos, daily.' },
    { name: 'Dog treat baking kit', emoji: '🐶', price: 26, tags: ['dogs', 'baking'], ages: [16, 99], vibes: ['funny', 'cozy'], rarity: 2, avoidTags: ['food'], blurb: 'Bake biscuits for the goodest boy.' },
    { name: 'Pet portrait commission voucher', emoji: '🖼️', price: 70, tags: ['cats', 'dogs', 'art'], ages: [16, 99], vibes: ['sentimental', 'luxe'], rarity: 3, avoidTags: [], blurb: 'Their pet, immortalised in watercolour.' },
    // travel & camping
    { name: 'Packing cubes set', emoji: '🧳', price: 25, tags: ['travel'], ages: [14, 99], vibes: ['practical'], rarity: 1, avoidTags: [], blurb: 'Suitcase Tetris, solved.' },
    { name: 'Scratch-off world map', emoji: '🗺️', price: 29, tags: ['travel'], ages: [14, 99], vibes: ['sentimental', 'funny'], rarity: 2, avoidTags: [], blurb: 'Every trip, scratched gold.' },
    { name: 'Enamel camp mug set', emoji: '🏕️', price: 24, tags: ['camping', 'coffee', 'tea'], ages: [14, 99], vibes: ['cozy'], rarity: 1, avoidTags: [], blurb: 'Coffee tastes better outdoors.' },
    { name: 'Headlamp, rechargeable', emoji: '🔦', price: 27, tags: ['camping', 'running', 'travel'], ages: [14, 99], vibes: ['practical', 'techy'], rarity: 1, avoidTags: [], blurb: 'Hands-free light for trails and tents.' },
    { name: 'Travel journal with prompts', emoji: '✈️', price: 22, tags: ['travel', 'writing'], ages: [14, 99], vibes: ['sentimental'], rarity: 2, avoidTags: [], blurb: 'Prompts that make trips into stories.' },
    // wine & food-adjacent
    { name: 'A bottle of natural wine', emoji: '🍷', price: 38, tags: ['wine', 'cooking'], ages: [21, 99], vibes: ['luxe', 'cozy'], rarity: 1, avoidTags: ['alcohol', 'food'], blurb: 'Funky, cloudy, conversation-starting.' },
    { name: 'Wine aerator + stopper set', emoji: '🍾', price: 31, tags: ['wine'], ages: [21, 99], vibes: ['practical', 'luxe'], rarity: 2, avoidTags: [], blurb: 'For the bottle that deserves better.' },
    { name: 'Chocolate tasting box', emoji: '🍫', price: 34, tags: ['cooking', 'movies'], ages: [10, 99], vibes: ['cozy', 'luxe'], rarity: 2, avoidTags: ['food'], blurb: 'Single-origin bars, ranked by the recipient.' },
    // skincare & fashion
    { name: 'Silk pillowcase', emoji: '🛏️', price: 39, tags: ['skincare', 'fashion'], ages: [16, 99], vibes: ['luxe', 'cozy'], rarity: 2, avoidTags: [], blurb: 'Hair and skin wake up happier.' },
    { name: 'Hand cream trio', emoji: '🧴', price: 26, tags: ['skincare'], ages: [14, 99], vibes: ['cozy', 'practical'], rarity: 1, avoidTags: ['scented'], blurb: 'Winter hands, rescued three ways.' },
    { name: 'Scented candle, cedar & amber', emoji: '🕯️', price: 30, tags: ['skincare', 'books', 'yoga'], ages: [16, 99], vibes: ['cozy', 'luxe'], rarity: 1, avoidTags: ['scented'], blurb: 'Instant cabin-in-the-woods.' },
    { name: 'Cashmere-blend scarf', emoji: '🧣', price: 65, tags: ['fashion', 'travel'], ages: [16, 99], vibes: ['luxe', 'cozy'], rarity: 1, avoidTags: [], blurb: 'Warmth that looks like a hug.' },
    { name: 'Minimalist card wallet', emoji: '👛', price: 42, tags: ['fashion', 'travel'], ages: [16, 99], vibes: ['practical', 'luxe'], rarity: 1, avoidTags: [], blurb: 'Six cards, folded bills, zero bulk.' },
    // games & puzzles
    { name: 'Award-winning board game', emoji: '🎲', price: 45, tags: ['board games'], ages: [10, 99], vibes: ['funny', 'cozy'], rarity: 1, avoidTags: [], blurb: 'The one that gets requested every game night.' },
    { name: '1000-piece art puzzle', emoji: '🧩', price: 24, tags: ['puzzles', 'art'], ages: [12, 99], vibes: ['cozy'], rarity: 1, avoidTags: [], blurb: 'A week of evenings, framed at the end.' },
    { name: 'Two-player card game', emoji: '🃏', price: 18, tags: ['board games', 'travel'], ages: [8, 99], vibes: ['funny', 'practical'], rarity: 2, avoidTags: [], blurb: 'Fits in a coat pocket, plays anywhere.' },
    { name: 'Chess set, travel magnetic', emoji: '♟️', price: 33, tags: ['board games', 'puzzles', 'travel'], ages: [10, 99], vibes: ['sentimental'], rarity: 2, avoidTags: [], blurb: 'For trains, parks and rematches.' },
    // anime & fun
    { name: 'Anime figure, desk size', emoji: '🌸', price: 48, tags: ['anime', 'gaming'], ages: [12, 50], vibes: ['funny', 'sentimental'], rarity: 2, avoidTags: [], blurb: 'Their favourite character, guarding the desk.' },
    { name: 'Manga box set, first arc', emoji: '📕', price: 55, tags: ['anime', 'books'], ages: [12, 50], vibes: ['cozy', 'sentimental'], rarity: 2, avoidTags: [], blurb: 'The whole first arc, ready to binge.' },
    { name: 'Novelty Christmas socks', emoji: '🧦', price: 15, tags: ['fashion'], ages: [8, 99], vibes: ['funny'], rarity: 1, avoidTags: [], blurb: 'A classic, worn ironically then daily.' },
    { name: 'Star projector lamp', emoji: '🌌', price: 44, tags: ['tech', 'movies', 'yoga'], ages: [8, 99], vibes: ['cozy', 'techy'], rarity: 2, avoidTags: [], blurb: 'A ceiling full of slow-moving stars.' },
    // experiences & sentimental
    { name: 'Pottery class for two', emoji: '🏺', price: 75, tags: ['crafts', 'art'], ages: [14, 99], vibes: ['sentimental', 'funny'], rarity: 3, avoidTags: ['experiences'], blurb: 'Muddy hands, wobbly bowls, great story.' },
    { name: 'Photo book of your year together', emoji: '📔', price: 40, tags: ['photography'], ages: [14, 99], vibes: ['sentimental'], rarity: 3, avoidTags: [], blurb: 'The gift that reliably makes people cry.' },
    { name: 'Donation in their name + card', emoji: '💝', price: 50, tags: ['plants', 'cats', 'dogs'], ages: [16, 99], vibes: ['sentimental'], rarity: 3, avoidTags: [], blurb: 'For the person who truly has everything.' },
    { name: 'Breakfast-in-bed voucher, handmade', emoji: '🥞', price: 10, tags: ['cooking'], ages: [8, 99], vibes: ['sentimental', 'funny'], rarity: 3, avoidTags: ['experiences', 'food'], blurb: 'Redeemable once, priceless anyway.' },
    // kids & teens
    { name: 'Build-your-own robot kit', emoji: '🤖', price: 59, tags: ['tech', 'gaming', 'crafts'], ages: [8, 16], vibes: ['techy', 'funny'], rarity: 2, avoidTags: [], blurb: 'Screws, sensors and a first program.' },
    { name: 'Illustrated atlas of animals', emoji: '🦁', price: 26, tags: ['books', 'cats', 'dogs'], ages: [5, 12], vibes: ['cozy'], rarity: 1, avoidTags: [], blurb: 'Maps, facts and very good drawings.' },
    { name: 'Water rocket kit', emoji: '🚀', price: 29, tags: ['camping', 'crafts'], ages: [8, 16], vibes: ['funny'], rarity: 2, avoidTags: [], blurb: 'Physics, but make it splash.' },
    // small-budget heroes
    { name: 'Coffee shop gift card', emoji: '🎫', price: 15, tags: ['coffee', 'tea'], ages: [12, 99], vibes: ['practical', 'cozy'], rarity: 1, avoidTags: [], blurb: 'Three good coffees, on you.' },
    { name: 'Handwritten letter + fancy chocolate', emoji: '💌', price: 12, tags: ['writing', 'books'], ages: [10, 99], vibes: ['sentimental'], rarity: 3, avoidTags: ['food'], blurb: 'Words first, chocolate second.' },
    { name: 'Plant cutting in a glass jar', emoji: '🌱', price: 8, tags: ['plants'], ages: [10, 99], vibes: ['sentimental', 'cozy'], rarity: 3, avoidTags: [], blurb: 'A piece of your plant, starting its own life.' },
    { name: 'Bookmark, brass and engraved', emoji: '🔖', price: 14, tags: ['books', 'writing'], ages: [10, 99], vibes: ['sentimental', 'practical'], rarity: 2, avoidTags: [], blurb: 'Small, heavy, satisfying.' }
  ];

  var CARD_OPENERS = {
    partner: ['For my favourite person', 'To the one who makes ordinary days good'],
    parent: ['Thank you for everything, always', 'For the person who taught me how to give'],
    friend: ['For my partner in crime', 'Because you make life funnier'],
    sibling: ['For my built-in best friend', 'Same team since day one'],
    colleague: ['Thanks for a great year of working together', 'For the teammate who makes work better'],
    child: ['For the coolest kid I know', 'Keep being curious'],
    other: ['Wishing you a warm and happy Christmas', 'A little something, with thanks']
  };

  function daysToChristmas(now) {
    now = now || new Date();
    var year = now.getFullYear();
    var xmas = new Date(year, 11, 25);
    if (now > new Date(year, 11, 26)) xmas = new Date(year + 1, 11, 25);
    return Math.ceil((xmas - now) / 86400000);
  }

  function scoreGift(gift, profile) {
    var matched = gift.tags.filter(function (t) { return profile.interests.indexOf(t) !== -1; });
    var interestScore = profile.interests.length
      ? Math.min(40, (matched.length / Math.min(2, profile.interests.length)) * 40)
      : 15;
    var budgetScore;
    if (gift.price <= profile.budget) {
      var ratio = gift.price / Math.max(1, profile.budget);
      budgetScore = 15 + 10 * Math.min(1, ratio / 0.8); // spending near budget scores best
    } else {
      budgetScore = Math.max(0, 15 - (gift.price - profile.budget) / 4);
    }
    var vibeScore = gift.vibes.indexOf(profile.vibe) !== -1 ? 20 : 6;
    var originality = gift.rarity * 5; // 5..15
    var total = Math.round(interestScore + budgetScore + vibeScore + originality);
    return {
      gift: gift, matched: matched,
      parts: { interest: Math.round(interestScore), budget: Math.round(budgetScore), vibe: vibeScore, originality: originality },
      total: total
    };
  }

  function rejectReason(scored, profile) {
    var g = scored.gift;
    if (g.price > profile.budget * 1.15) return 'over budget by $' + (g.price - profile.budget);
    if (scored.matched.length === 0) return 'no interest match';
    if (g.vibes.indexOf(profile.vibe) === -1) return 'wrong vibe (wanted ' + profile.vibe + ')';
    return 'scored ' + scored.total + ', just below the cut';
  }

  /*
   * profile: { relationship, age, interests[], budget, vibe, avoid[] , name?}
   * returns { trace: [{agent, lines[]}], picks: [scored x3], rejected: [{name, reason}], card, daysLeft }
   */
  function run(profile, now) {
    var trace = [];
    var daysLeft = daysToChristmas(now);

    // 1. Profiler
    var who = profile.name ? profile.name : 'your ' + profile.relationship;
    trace.push({ agent: 'Profiler', lines: [
      'Recipient: ' + who + ', age ~' + profile.age + '.',
      'Interests on file: ' + (profile.interests.join(', ') || 'none given — going broad') + '.',
      'Vibe requested: ' + profile.vibe + '.'
    ]});

    // 2. Constraints
    var constraintLines = ['Budget cap: $' + profile.budget + ' (stretch allowed to $' + Math.round(profile.budget * 1.15) + ').'];
    if (profile.avoid && profile.avoid.length) constraintLines.push('Avoiding: ' + profile.avoid.join(', ') + '.');
    if (daysLeft >= 0 && daysLeft <= 7) constraintLines.push('Only ' + daysLeft + ' day(s) to Christmas — favour in-store / instant gifts over slow shipping.');
    else if (daysLeft > 7) constraintLines.push(daysLeft + ' days to Christmas — shipping is still safe.');
    trace.push({ agent: 'Constraint checker', lines: constraintLines });

    // 3. Brainstorm: filter pool
    var pool = GIFTS.filter(function (g) {
      if (profile.age < g.ages[0] || profile.age > g.ages[1]) return false;
      if (profile.avoid && g.avoidTags.some(function (t) { return profile.avoid.indexOf(t) !== -1; })) return false;
      if (profile.relationship === 'colleague' && g.avoidTags.indexOf('experiences') !== -1) return false;
      if (g.price > profile.budget * 1.15) return false;
      return true;
    });
    trace.push({ agent: 'Brainstormer', lines: [
      'Searched ' + GIFTS.length + ' gift ideas, kept ' + pool.length + ' that fit age, budget and avoid-list.'
    ]});

    // 4. Critic: score, rank, explain rejections
    var scored = pool.map(function (g) { return scoreGift(g, profile); })
      .sort(function (a, b) { return b.total - a.total; });
    var picks = scored.slice(0, 3);
    var rejected = scored.slice(3, 6).map(function (s) {
      return { name: s.gift.name, reason: rejectReason(s, profile) };
    });
    var criticLines = picks.map(function (p, i) {
      return '#' + (i + 1) + ' ' + p.gift.name + ' — ' + p.total + '/100' +
        (p.matched.length ? ' (matches: ' + p.matched.join(', ') + ')' : '');
    });
    rejected.forEach(function (r) { criticLines.push('Cut: ' + r.name + ' — ' + r.reason + '.'); });
    trace.push({ agent: 'Critic', lines: criticLines });

    // 5. Card writer
    var openers = CARD_OPENERS[profile.relationship] || CARD_OPENERS.other;
    var opener = openers[Math.floor(Math.random() * openers.length)];
    var top = picks[0];
    var card = opener + (profile.name ? ', ' + profile.name : '') + '.\n' +
      'I asked a tiny agent to help me pick this ' + (top ? top.gift.name.toLowerCase() : 'gift') +
      ' for you — it checked your interests, my budget, and still had opinions.\n' +
      'Merry Christmas! 🎄';
    trace.push({ agent: 'Card writer', lines: ['Drafted a card message you can copy as-is.'] });

    return { trace: trace, picks: picks, rejected: rejected, card: card, daysLeft: daysLeft, poolSize: pool.length };
  }

  return { INTERESTS: INTERESTS, VIBES: VIBES, GIFTS: GIFTS, run: run, daysToChristmas: daysToChristmas };
});
