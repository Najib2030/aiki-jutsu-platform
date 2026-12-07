// src/utils/profanity.js
//
// Profanity + bad-URL detection for en / fr / ar / Franco-Arabic (darija).
//
//   containsProfanity(text)                      -> boolean
//   containsProfanity(text, { includeMild: false }) -> strict signal only
//   findProfanity(text)                          -> matched string or null
//   containsBadUrl(text)                         -> boolean
//   validateMessageText(text)                    -> { ok, reason, match? }
//
// Matching is Unicode-aware: word edges are computed with \p{L}\p{N}, not \b
// (which is ASCII-only and silently misses every French word ending in é, è…).
// Arabic entries allow و/ب/ل/ك/ال… prefixes and ها/هم/نا/ي/ك… suffixes.
// Text and word list are both NFC-normalized, quote-normalized, stripped of
// harakat/tatweel, and alef/ya/ta-marbuta folded before matching.

export const BAD_WORDS = {
  en: [
    // ── f-bomb ──────────────────────────────────────────────
    'fuck', 'fucks', 'fucked', 'fucker', 'fuckers', 'fuckery',
    'fucking', 'fuckin', 'fuckingly', 'fuckup', 'fuck-up',
    'fuckwit', 'fuckwits', 'fucktard', 'fucktards', 'fuckface',
    'clusterfuck', 'mindfuck', 'motherfucker', 'motherfuckers',
    'motherfucking', 'unfuckingbelievable', 'fubar',
    'fuk', 'fukk', 'fuq', 'fck', 'fcking', 'phuck', 'f*ck', 'f**k',
    'f*cking', 'frick', 'frickin', 'fricking', 'freaking', 'freakin',
    'effing',
    'fuck off', 'fuck you', 'fuck me', 'fuck yeah',
    'what the fuck', 'who the fuck', 'for fucks sake',
    "for fuck's sake", 'holy fuck', 'oh fuck', 'no fucking way',
    // ── shit ────────────────────────────────────────────────
    'shit', 'shits', 'shitty', 'shitting', 'shitted', 'sh*t',
    'shithead', 'shitheads', 'shitshow', 'shitstorm', 'shitfaced',
    'shit-faced', 'shitlist', 'shite', 'shites', 'shitey',
    'bullshit', 'bullshitter', 'bullshitting', 'horseshit',
    'dogshit', 'dipshit', 'dipshits', 'apeshit', 'batshit',
    'chickenshit', 'deepshit',
    'holy shit', 'oh shit', 'no shit', 'full of shit',
    'piece of shit', 'shit happens', 'shit hit the fan',
    // ── piss ────────────────────────────────────────────────
    'piss', 'pissed', 'pissing', 'pisser', 'pissed off',
    'piss off', 'piss up', 'pissup', 'take the piss',
    // ── ass / arse ──────────────────────────────────────────
    'ass', 'asses', 'a**', 'asshole', 'assholes', 'asshat', 'asshats',
    'asswipe', 'assclown', 'dumbass', 'dumbasses', 'jackass',
    'jackasses', 'smartass', 'smartasses', 'kickass', 'badass',
    'fatass', 'lardass', 'hardass', 'sweetass', 'halfass',
    'half-assed', 'pain in the ass', 'pain in the arse',
    'kiss my ass', 'bust my ass',
    'arse', 'arses', 'arsehole', 'arseholes', 'arsed', 'arsing',
    'arsey', 'arsy',
    // ── cunt ────────────────────────────────────────────────
    'cunt', 'cunts', 'cunty', 'cunting', 'cuntish', 'cuntface',
    // ── bastard ─────────────────────────────────────────────
    'bastard', 'bastards', 'bastardly', 'bastardized',
    // ── bitch ───────────────────────────────────────────────
    'bitch', 'bitches', 'b*tch', 'bitchy', 'bitching', 'bitched',
    'bitchin', 'bitchiness', 'bitchslap', 'sonofabitch',
    'son of a bitch', 'son of a gun',
    // ── damn ────────────────────────────────────────────────
    'damn', 'damned', 'damning', 'damnit', 'dammit', 'd*mn',
    'goddamn', 'goddamned', 'goddamnit', 'goddammit',
    'goddam', 'damnation', 'damn it', 'damn you',
    // ── hell ────────────────────────────────────────────────
    'hell', 'hellish', 'helluva', 'hellhole', 'hells',
    'what the hell', 'as hell', 'hell yeah', 'raise hell',
    // ── crap ────────────────────────────────────────────────
    'crap', 'craps', 'crappy', 'crapper', 'crapola', 'craptastic',
    'crap shoot', 'holy crap', 'cut the crap',
    // ── dick / cock ─────────────────────────────────────────
    'dick', 'dicks', 'dickhead', 'dickheads', 'dickish',
    'dickwad', 'dickwads', 'dick pic', 'dick pics',
    'cock', 'cocks', 'cocky', 'cocked', 'cocksure',
    'cocksucker', 'cocksuckers', 'cockup', 'cock-up',
    // ── prick / knob ────────────────────────────────────────
    'prick', 'pricks', 'prickly',
    'knob', 'knobs', 'knobhead', 'knobheads', 'knob-end',
    'bellend', 'bell end', 'bell-end',
    // ── genitals / anatomy ──────────────────────────────────
    'pussy', 'pussies', 'puss',
    'tit', 'tits', 'titties', 'titty', 'boob', 'boobs',
    'boobies', 'booby', 'sideboob', 'moobs', 'jugs',
    'bollocks', 'bollock', 'bollox', 'bollocking',
    'balls', 'ballsy', 'blue balls', 'balls deep',
    'wang', 'schlong', 'pecker', 'boner', 'boners', 'hardon',
    'hard-on', 'chubby', 'grower',
    'jizz', 'spunk', 'cum', 'cums', 'cumming', 'cumshot',
    'creampie', 'cream pie',
    'dildo', 'dildos', 'vibrator', 'butt plug', 'buttplug',
    'penis', 'penile', 'phallus', 'phallic',
    'vagina', 'vaginal', 'vulva', 'labia', 'clit', 'clitoris',
    'scrotum', 'testicle', 'testicles', 'semen', 'pubes',
    'pubic', 'anus', 'butt', 'butts', 'buttocks', 'booty',
    'turd', 'turds', 'dingleberry',
    // ── sex acts ────────────────────────────────────────────
    'blowjob', 'blow job', 'blowjobs', 'handjob', 'hand job',
    'handjobs', 'rimjob', 'rim job', 'rimjobs',
    'threesome', 'foursome', 'orgy', 'orgies',
    'orgasm', 'orgasms', 'orgasmic', 'anal', 'oral',
    'doggy style', 'doggystyle', 'missionary', 'sixty-nine',
    'fingering', 'fisted', 'fisting', 'edging',
    'nsfw', 'porn', 'porno', 'pornography', 'pornographic',
    'xxx', 'hentai', 'onlyfans', 'camgirl', 'camgirls',
    'bdsm', 'fetish', 'fetishes', 'kink', 'kinky',
    'milf', 'dilf', 'gilf', 'thicc',
    'sex', 'sexy', 'sexier', 'sexiest', 'sexy time',
    'nip slip', 'cameltoe', 'camel toe', 'wardrobe malfunction',
    'erotic', 'erotica', 'foreplay',
    'one night stand', 'hookup', 'hook up',
    // ── insults / general ───────────────────────────────────
    'idiot', 'idiots', 'idiotic', 'idiotically',
    'imbecile', 'imbeciles', 'imbecilic',
    'moron', 'morons', 'moronic',
    'retard', 'retards', 'retarded',
    'dumbo',
    'douche', 'douches', 'douchebag', 'douchebags', 'douchey',
    'scumbag', 'scumbags', 'sleazebag', 'sleazebags', 'slimeball',
    'loser', 'losers', 'luser', 'lusers',
    'suck', 'sucks', 'sucked', 'sucky', 'sucker',
    'tosser', 'tossers', 'tosspot', 'tosspots',
    'pillock', 'pillocks', 'plonker', 'plonkers', 'prat', 'prats',
    'numpty', 'numpties', 'muppet', 'muppets', 'div', 'divvy',
    'git', 'gits', 'berk', 'berks', 'sod', 'sodding', 'sod off',
    'bugger', 'buggers', 'buggered', 'buggery', 'buggering',
    'wanker', 'wankers', 'wank', 'wanked', 'wanking', 'wanky',
    'twat', 'twats', 'twatty', 'twatwaffle',
    'slut', 'sluts', 'slutty', 'sluttish', 'sluttery',
    'whore', 'whores', 'whoring', 'whorish',
    'skank', 'skanks', 'skanky', 'slag', 'slags', 'slaggy',
    'hoe', 'hoes', 'tart', 'tarts',
    'minge', 'quim', 'fanny', 'fannies',
    'pissflaps', 'gobshite', 'gobshites', 'feck', 'feckin',
    'fecking', 'bloody', 'ruddy', 'bleeding', 'blimey',
    'poxy', 'poo', 'poop', 'poopy', 'pooped',
    'fart', 'farts', 'farted', 'farting', 'farty',
    'puke', 'puked', 'puking', 'barf', 'barfed', 'ralph',
    'snot', 'booger', 'boogers', 'crud', 'gunk', 'goo',
    'flab', 'flabby', 'blubber', 'lard', 'lardy',
    'ugly', 'uglier', 'ugliest', 'homely',
    'stupid', 'stupider', 'stupidest', 'stupidity',
    'dumb', 'dumber', 'dumbest', 'dumbly',
    'dork', 'dorks', 'dorky', 'nerd', 'nerds', 'nerdy',
    'geek', 'geeks', 'geeky', 'weirdo', 'weirdos',
    'creep', 'creeps', 'creepy', 'creeper',
    'freak', 'freaks', 'freaky', 'friggin', 'frigging',
    'lame', 'lameass', 'meh', 'blah', 'ugh', 'yuck', 'yucky',
    'ew', 'gross', 'grosser', 'nasty', 'nastier', 'nastiest',
    'nigga', 'niggas', 'nigger', 'niggers',
    // ── abbreviations / netspeak ────────────────────────────
    'wtf', 'wth', 'omfg', 'ffs', 'stfu', 'gtfo', 'idgaf',
    'fml', 'bs', 'af', 'tf', 'smh', 'smdh',
    'pita', 'imo', 'tbh', 'nvm',
  ],
  fr: [
    // ── merde ───────────────────────────────────────────────
    'merde', 'merdes', 'merdique', 'merdiques', 'merdier',
    'merdouille', 'emmerde', 'emmerdes', 'emmerder',
    'emmerdeur', 'emmerdeurs', 'emmerdeuse', 'emmerdeuses',
    'emmerdant', 'emmerdante', 'emmerdé', 'emmerdée',
    'emmerdés', 'emmerdées', 'démerde', 'démerder',
    'putain', 'putains', 'putain de', 'pute', 'putes',
    'putasser', 'putasserie',
    // ── con ─────────────────────────────────────────────────
    'con', 'cons', 'conne', 'connes', 'connerie', 'conneries',
    'connard', 'connards', 'connasse', 'connasses', 'connement',
    'con-con', 'déconner', 'déconne', 'déconnant', 'déconnade',
    // ── salaud / salope ─────────────────────────────────────
    'salaud', 'salauds', 'salope', 'salopes', 'salopard',
    'salopards', 'saloperie', 'saloperies', 'salopette',
    'enfoiré', 'enfoirée', 'enfoirés', 'enfoirées', 'enfoirer',
    'pétasse', 'pétasses', 'pouffiasse', 'poufiasses',
    'grognasse', 'grognasses', 'tarlouze', 'tarlouzes',
    'lopette', 'lopettes', 'lavette', 'lavettes',
    // ── foutre ──────────────────────────────────────────────
    'foutre', 'foutu', 'foutue', 'foutus', 'foutues',
    'foutaise', 'foutaises', 'fouterie', 'foutoir',
    'fous le camp', 'foutre le camp', 'va te faire foutre',
    'nique ta mère', 'nique sa mère', 'fils de pute',
    // ── bite / couille / cul ────────────────────────────────
    'bite', 'bites', 'couille', 'couilles', 'couillon',
    'couillons', 'couillonne', 'couillonnade', 'couillonner',
    'cul', 'culs', 'culotte', 'culotter', 'enculer', 'enculé',
    'enculée', 'enculés', 'enculées', 'enculage',
    'chatte', 'chattes', 'zizi', 'zizette', 'nichon',
    'nichons', 'néné', 'nénés', 'fesse', 'fesses', 'fessier',
    'fessée', 'pénis', 'vagin', 'puberté',
    // ── branler / niquer ────────────────────────────────────
    'branler', 'branle', 'branleurs', 'branleur', 'branleuse',
    'branlette', 'branlettes', 'branlo', 'niquer', 'nique',
    'niqué', 'niquée', 'niqués', 'niquées', 'niquage',
    // ── chier / pisser / péter ──────────────────────────────
    'chier', 'chie', 'chié', 'chieuse', 'chieur', 'chieurs',
    'chiasse', 'chiant', 'chiante', 'chiants', 'chiantes',
    'chierie', 'chiotte', 'chiottes',
    'pisser', 'pisse', 'pissé', 'pisseux', 'pisseuse',
    'pissou', 'pétard', 'péter', 'pète', 'pété', 'pétée',
    'pétage', 'prout', 'caca', 'crotte', 'crottes', 'morpion',
    'pet', 'pets',
    // ── dégueulasse ─────────────────────────────────────────
    'dégueulasse', 'dégueulasses', 'dégueu', 'dégueulasser',
    'dégueulassé', 'dégueulade', 'gerber', 'gerbe', 'gerbé',
    'vomi', 'vomir', 'vomissure', 'vomissures',
    // ── gueule / bordel ─────────────────────────────────────
    'gueule', 'gueuler', 'gueulard', 'ta gueule',
    'ferme ta gueule', 'bordel', 'bordel de merde', 'bordel à cul',
    'nom de dieu', 'bon dieu', 'sacredieu', 'diantre',
    'purée', 'crotte de bique', 'la vache', 'fichtre',
    'fichtrement', 'flûte', 'zut', 'zut alors',
    // ── insultes ────────────────────────────────────────────
    'abruti', 'abrutie', 'abrutis', 'abruties', 'abrutissement',
    'crétin', 'crétine', 'crétins', 'crétines', 'crétinisme',
    'débile', 'débiles', 'débilité', 'idiot', 'idiote', 'idiots',
    'idiotes', 'imbécile', 'imbéciles', 'imbécillité',
    'nul', 'nulle', 'nuls', 'nulles', 'nulité', 'nazes', 'naze',
    'minable', 'minables', 'moche', 'mocheté', 'boudin',
    'gros lard', 'grosse vache', 'sac à puces', 'empoté',
    'empotée', 'maladroit', 'maladroite', 'lourdaud', 'lourdeau',
    'andouille', 'nouille', 'cruche', 'pigeon', 'poire',
    'tarte', 'truffe', 'cornichon', 'guignol', 'clown',
    'as-tu-vu', 'frimeur', 'frimeuse', 'parasite', 'profiteur',
    'radin', 'radine', 'rapiat', 'rapiate', 'gratteux', 'gratteuse',
    'fdp', 'ptn', 'ptdr', 'mdr', 'tg', 'jsp', 'flemme',
    'casse-couilles', 'casse-pieds', 'emmerdeur public',
    'langue de pute', 'peau de vache', 'teigne', 'rosbif',
  ],
  ar: [
    // ── أعضاء / جسد ────────────────────────────────────────
    'طيز', 'أطاييز', 'طواييز', 'مؤخرة', 'كفل',
    'ترمة', 'ترمتك',
    'كس', 'كساس', 'كسكسة', 'كسي', 'كسك',
    'زب', 'دزب', 'زبي', 'أير', 'عير', 'بتاع',
    'كر', 'كرك', 'كركوم', 'كري', 'تبون', 'طبون',
    'بز', 'بزازل', 'بزي', 'بزة', 'بزازة',
    'بزوز', 'بزولا', 'بزول', 'بزولة',
    'نهد', 'نهود',
    'الحوا', 'الحوى', 'حواي', 'نحويك', 'تحوا', 'تحوى',

    // ── بذاءة / شتائم جنسية ────────────────────────────────
    'شرموط', 'شرموطة', 'شراميط',
    'عاهرة', 'عاهرات', 'عهر', 'دعارة', 'داعر', 'داعرة',
    'قحبة', 'قحاب', 'قحب',
    'مومس', 'مومسات', 'بغي', 'بغايا',
    'زانية', 'زانيات', 'قلوة', 'قلاوي',
    'زامل', 'زوامل',
    'قواد', 'مقود', 'تقود', 'تقودو', 'ديوث', 'خول',
    'نيك', 'نياك', 'منيك',

    // ── فضلات / وظائف جسدية ───────────────────────────────
    'خرا', 'خراي', 'حزق', 'حزاق', 'حزقة',
    'بول', 'ضرطة', 'فسوة',
  ],
  // ── Franco-Arabic / darija (Latin script) ────────────────
  darija: [
    'w9', 'zbi', 'zebi', 'zeb', '9a7ba', '9ahba', '9a7be',
    'kahba', 'charmouta', 'charmota', 'kess', 'tboun', '9lawi',
    'zamel', 'nik', 'nak', 'hmar', 'mok',
  ],
};

// Words that are technically profanity but show up in ordinary prose.
// Pass { includeMild: false } to suppress them and get a strict signal only.
export const MILD_WORDS = new Set([
  // en
  'git', 'gits', 'con', 'div', 'divvy', 'pet', 'tart', 'tarts', 'hoe',
  'hoes', 'fanny', 'fannies', 'muppet', 'muppets',
  'ass', 'asses', 'balls', 'suck', 'sucks', 'sucked', 'sucky', 'sucker',
  'piss', 'pissed', 'pissing', 'pisser', 'crap', 'craps', 'crappy',
  'damn', 'damned', 'damning', 'damnit', 'dammit', 'hell', 'hellish',
  'helluva', 'hellhole', 'hells', 'bastard', 'bastards',
  'idiot', 'idiots', 'idiotic', 'moron', 'morons', 'moronic',
  'stupid', 'stupider', 'stupidest', 'stupidity', 'dumb', 'dumber',
  'dumbest', 'dumbly', 'lame', 'meh', 'blah', 'ugh', 'ew', 'yuck',
  'yucky', 'gross', 'grosser', 'nasty', 'nastier', 'nastiest', 'ugly',
  'uglier', 'ugliest', 'homely', 'nerd', 'nerds', 'nerdy', 'geek',
  'geeks', 'geeky', 'dork', 'dorks', 'dorky', 'weirdo', 'weirdos',
  'creep', 'creeps', 'creepy', 'creeper', 'freak', 'freaks', 'freaky',
  'wtf', 'wth', 'ffs', 'bs', 'af', 'tf', 'smh', 'smdh', 'imo', 'tbh',
  'nvm', 'pita', 'fml', 'idgaf', 'blimey', 'bloody', 'ruddy',
  'bleeding', 'sod', 'sodding', 'prat', 'prats', 'berk', 'berks',
  'poo', 'poop', 'poopy', 'pooped', 'fart', 'farts', 'farted',
  'farting', 'farty', 'puke', 'puked', 'puking', 'barf', 'barfed',
  'ralph', 'snot', 'booger', 'boogers', 'crud', 'gunk', 'goo',
  'tit', 'tits', 'titties', 'titty', 'boob', 'boobs', 'boobies',
  'booby', 'sideboob', 'moobs', 'jugs', 'butt', 'butts', 'buttocks',
  'booty', 'wang', 'pecker', 'chubby', 'grower', 'penis', 'vagina',
  'vulva', 'labia', 'clit', 'clitoris', 'scrotum', 'testicle',
  'testicles', 'semen', 'pubes', 'pubic', 'anus', 'orgasm', 'orgasms',
  'orgasmic', 'anal', 'oral', 'sex', 'sexy', 'sexier', 'sexiest',
  'nsfw', 'porn', 'porno', 'pornography', 'pornographic', 'xxx',
  'hentai', 'onlyfans', 'camgirl', 'camgirls', 'bdsm', 'fetish',
  'fetishes', 'kink', 'kinky', 'milf', 'dilf', 'gilf', 'thicc',
  'erotic', 'erotica', 'foreplay', 'hookup', 'hook up',
  'one night stand', 'son of a gun',
  // fr
  'cons', 'conne', 'connes', 'connerie', 'conneries', 'connement',
  'con-con', 'nul', 'nulle', 'nuls', 'nulles', 'nulité', 'naze',
  'nazes', 'moche', 'mocheté', 'flûte', 'zut', 'zut alors', 'purée',
  'la vache', 'fichtre', 'diantre', 'sacredieu', 'pets', 'prout',
  'caca', 'crotte', 'crottes', 'morpion', 'pissou', 'culotte',
  'fesse', 'fesses', 'fessier', 'fessée', 'pénis', 'vagin',
  'puberté', 'gueule', 'gueuler', 'gueulard', 'ta gueule', 'bordel',
  'andouille', 'nouille', 'cruche', 'pigeon', 'poire', 'tarte',
  'truffe', 'cornichon', 'guignol', 'clown', 'frimeur', 'frimeuse',
  'parasite', 'profiteur', 'radin', 'radine', 'rapiat', 'rapiate',
  'gratteux', 'gratteuse', 'maladroit', 'maladroite', 'lourdaud',
  'lourdeau', 'empoté', 'empotée', 'minable', 'minables', 'boudin',
  'mdr', 'ptdr', 'jsp', 'flemme', 'tg', 'ptn',
  // ar
  'كر', 'كرك', 'بز', 'بزة', 'بزازة', 'بزي', 'بول', 'بتاع', 'كس',
  'كسي', 'كسك', 'طيز', 'زب', 'عير', 'أير', 'اير', 'نهد', 'نهود',
  'قواد', 'مقود', 'تقود', 'بغي', 'زامل', 'زوامل', 'زبي', 'حزق',
  'حزاق', 'حزقة', 'فسوة', 'ضرطة', 'خول', 'ديوث',
]);

export const BAD_URL_HOSTS = [
  // ── URL shorteners ───────────────────────────────────────
  'bit.ly', 'bitly.com', 'tinyurl.com', 'tiny.cc', 'tiny.one',
  'goo.gl', 'ow.ly', 'is.gd', 'v.gd', 'buff.ly', 'dlvr.it',
  'ift.tt', 'cutt.ly', 'rb.gy', 'shorturl.at', 'shrtco.de',
  's.id', 'lnkd.in', 'trib.al', 'mcaf.ee', 'soo.gd',
  'clck.ru', 'vk.cc', 'u.to', 'zpr.io', 'qptr.ru',
  '1url.com', 'srt.am', 'cutt.us', 'shorte.st', 'sh.st',
  'tr.im', 'vurl.com', 'xurls.net', '2.gy', 'rlu.ru',
  'urlz.fr', 'lien.sh', 'l1nq.com', 'flip.it', 't.ly',
  'p4.pm', 'shrturl.co', 'clk.im', 'shorturl.com', 'pt.rs',
  'short.io', 'bl.ink', 'rebrand.ly', 't2m.io', 'link.sg',
  'gurl.es', 'korta.nu', 'snipurl.com', 'url.ie', 'hex.io',
  'c2n.me', '4ty.me', 'b23.ru', 'clck.me', 'u.nu',
  't.co', 't.me', 'amzn.to', 'fb.me', 'youtu.be', 'wp.me',
  'msft.it', 'redd.it', 'spoti.fi', 'apple.co', 'instagr.am',
  // ── ad / redirect / paid-link gateways ───────────────────
  'adf.ly', 'adfly.com', 'ouo.io', 'ouo.press', 'shrinkme.io',
  'shrinkearn.com', 'exe.io', 'exey.io', 'clk.sh', 'za.gl',
  'za.uy', 'bc.vc', 'cur.lv', 'cuty.io', 'linkvertise.com',
  'linkvertise.net', 'link-to.net', 'boost.ink', 'mboost.me',
  'fas.li', 'gplinks.co', 'droplink.co', 'tnlink.in',
  'urlsopen.com', 'oke.io', 'tei.ai', 'shrinkforearn.in',
  'indianshortner.in', 'ez4short.com', 'try2link.com',
  'mdisk.me', 'yoshare.net', 'shrink.pe', 'tii.ai',
  'spaste.com', 'sub2unlock.com', 'sub2get.com',
  'upfiles.com', 'sfile.co', 'loot-link.com', 'lootlinks.co',
  'justpaste.it', 'telegra.ph', 'controlc.com',
  // ── link-in-bio / link hubs ──────────────────────────────
  'linktr.ee', 'bio.link', 'beacons.ai', 'campsite.bio',
  'solo.to', 'msha.ke', 'snipfeed.co', 'taplink.cc',
  'later.com', 'linkin.bio', 'allmylinks.com', 'linkr.bio',
  'shor.by', 'direct.me', 'milkshake.app', 'withkoji.com',
  'discord.gg',
  // ── disposable / temp email ──────────────────────────────
  'mailinator.com', 'yopmail.com', 'guerrillamail.com',
  '10minutemail.com', 'tempmail.com', 'temp-mail.org',
  'trashmail.com', 'sharklasers.com', 'getnada.com',
  'dispostable.com', 'maildrop.cc', 'mintemail.com',
  'throwawaymail.com', 'mailnesia.com', 'spamgourmet.com',
  'grr.la', 'guerrillamail.net', 'guerrillamail.org',
  // ── adult / NSFW ─────────────────────────────────────────
  'pornhub.com', 'xvideos.com', 'xnxx.com', 'xhamster.com',
  'redtube.com', 'youporn.com', 'spankbang.com', 'eporner.com',
  'hqporner.com', 'motherless.com', 'beeg.com', 'drtuber.com',
  'tnaflix.com', 'sunporno.com', 'porntrex.com', 'hclips.com',
  'upornia.com', 'tubegalore.com', 'sex.com', 'porn.com',
  'youjizz.com', 'empflix.com', 'gotporn.com', 'pornhd.com',
  'brazzers.com', 'realitykings.com', 'naughtyamerica.com',
  'bangbros.com', 'mofos.com', 'teamskeet.com', 'evilangel.com',
  'digitalplayground.com', 'private.com', '21sextury.com',
  'blacked.com', 'tushy.com', 'onlyfans.com', 'fansly.com',
  'chaturbate.com', 'stripchat.com', 'cam4.com',
  'livejasmin.com', 'bongacams.com', 'myfreecams.com',
  'camsoda.com', 'flirt4free.com', 'nhentai.net',
  'e-hentai.org', 'rule34.xxx', 'hanime.tv', 'fapello.com',
  'erome.com', 'imagefap.com', 'imx.to', 'literotica.com',
  'sxyprn.com', 'txxx.com', 'nuvid.com', 'porn300.com',
  // ── piracy / streaming mirrors ───────────────────────────
  'thepiratebay.org', '1337x.to', 'yts.mx', 'rarbg.to',
  'fmovies.to', 'fmovies.wtf', 'soap2day.to', 'putlocker.vip',
  'primewire.li', 'myflixer.to', 'hurawatch.com', 'zoro.to',
  'aniwatch.to', '9anime.to', 'gogoanime.tv', 'kissasian.sh',
  // ── file / paste dumps ───────────────────────────────────
  'mediafire.com', 'mega.nz', 'anonfiles.com', '1fichier.com',
  'rapidgator.net', 'uploadhaven.com', 'pixeldrain.com',
];

// ════════════════════════════════════════════════════════════════
// Helpers — you usually don't need to touch below this line
// ════════════════════════════════════════════════════════════════

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const APOSTROPHES = /[\u2018\u2019\u02BC\u2032]/g;
const AR_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

// NFC, straighten quotes, strip Arabic harakat/tatweel, fold alef/ya/ta-marbuta.
// Applied identically to input text and to every dictionary entry.
function normalizeInput(s) {
  return s
    .normalize('NFC')
    .replace(APOSTROPHES, "'")
    .replace(AR_DIACRITICS, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .toLowerCase();
}

// Unicode-aware token edges. \b is ASCII-only, so it fails after é/è/û and
// treats every Arabic letter as a boundary.
const L = '(?<![\\p{L}\\p{N}_])';
const R = '(?![\\p{L}\\p{N}_])';

// Arabic clitics: و/ف/ب/ك/ل/ال… prefixes, ها/هم/نا/ي/ك… suffixes.
const AR_PRE = '(?:(?:ال|وال|فال|بال|لل|وب|ول|و|ف|ب|ك|ل))?';
const AR_SUF = '(?:(?:هما|ها|هم|هن|نا|ات|ين|ون|ي|ك|ه))?';

const MILD = new Set([...MILD_WORDS].map(normalizeInput));

function sortAlts(words) {
  return [...new Set(words)]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegex)
    .join('|');
}

const strong = { latin: [], arabic: [] };
const mild = { latin: [], arabic: [] };

for (const list of Object.values(BAD_WORDS)) {
  for (const raw of list) {
    if (typeof raw !== 'string') continue;
    const word = normalizeInput(raw).trim();
    if (!word) continue;
    const bucket = MILD.has(word) ? mild : strong;
    bucket[/[\u0600-\u06FF]/.test(word) ? 'arabic' : 'latin'].push(word);
  }
}

function buildRegex(latinWords, arabicWords) {
  const parts = [];
  if (latinWords.length) parts.push(`${L}(?:${sortAlts(latinWords)})${R}`);
  if (arabicWords.length) {
    parts.push(`${L}${AR_PRE}(?:${sortAlts(arabicWords)})${AR_SUF}${R}`);
  }
  return parts.length ? new RegExp(parts.join('|'), 'iu') : null;
}

const STRONG_RE = buildRegex(strong.latin, strong.arabic);
const MILD_RE = buildRegex(mild.latin, mild.arabic);

export function findProfanity(text, { includeMild = true } = {}) {
  if (typeof text !== 'string' || !text) return null;
  const normalized = normalizeInput(text);
  const hit =
    (STRONG_RE && STRONG_RE.exec(normalized)) ||
    (includeMild && MILD_RE && MILD_RE.exec(normalized));
  return hit ? hit[0] : null;
}

export function containsProfanity(text, options) {
  return findProfanity(text, options) !== null;
}

const HOSTS = [
  ...new Set(
    BAD_URL_HOSTS.map((h) => String(h || '').toLowerCase().trim()).filter(Boolean),
  ),
];

// Host must start and end at a token edge, so "menu.numbers" no longer
// matches "u.nu" while "https://www.pornhub.com/x" still matches.
const HOST_RE = HOSTS.length
  ? new RegExp(
      `${L}(?:${HOSTS.sort((a, b) => b.length - a.length).map(escapeRegex).join('|')})${R}`,
      'iu',
    )
  : null;

export function containsBadUrl(text) {
  if (typeof text !== 'string' || !text || !HOST_RE) return false;
  return HOST_RE.test(text);
}

export function validateMessageText(text, options = {}) {
  if (typeof text !== 'string' || !text.trim()) {
    return { ok: false, reason: 'empty' };
  }
  if (containsProfanity(text, options)) {
    return { ok: false, reason: 'profanity', match: findProfanity(text, options) };
  }
  if (containsBadUrl(text)) {
    return { ok: false, reason: 'badUrl' };
  }
  return { ok: true, reason: null };
}