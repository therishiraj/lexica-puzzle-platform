// Deterministic seeded RNG (mulberry32)
function seededRng(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Date string -> seed integer
function dateSeed(dateStr: string): number {
  return dateStr.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 0) >>> 0;
}

// 300 common 5-letter words
const WORD_LIST = [
  'about','above','abuse','actor','acute','admit','adopt','adult','after','again',
  'agent','agree','ahead','alarm','album','alert','alien','align','alive','alley',
  'allow','alone','along','alter','angel','anger','angle','angry','anime','apart',
  'apple','apply','arena','argue','arise','array','arrow','aside','asset','atlas',
  'audio','audit','avail','avoid','award','aware','awful','badly','baker','basic',
  'basis','beach','began','begin','being','below','bench','bible','birth','black',
  'blade','blame','bland','blank','blast','blaze','bleed','blend','bless','blind',
  'block','blood','bloom','blown','blues','blunt','board','boast','bonus','boost',
  'bound','brace','brain','brand','brave','bread','break','breed','brick','bride',
  'brief','bring','broad','broke','brown','brush','build','built','bunch','burst',
  'buyer','cabin','cable','camel','candy','carry','catch','cause','cease','chain',
  'chair','chaos','charm','chase','cheap','check','cheek','chess','chest','chief',
  'child','china','choir','chose','chunk','civil','claim','class','clean','clear',
  'clerk','click','climb','cling','clock','clone','close','cloth','cloud','coast',
  'comes','comic','coral','count','court','cover','crack','craft','crash','crazy',
  'cream','creek','crime','crisp','cross','crowd','crown','cruel','crush','curve',
  'cycle','daily','dance','dated','dealt','decay','delay','delta','depth','derby',
  'devil','digit','dirty','disco','dizzy','doing','doubt','dough','draft','drain',
  'drama','drawn','dream','drive','drove','dying','eagle','early','earth','eight',
  'elite','empty','enemy','enjoy','enter','entry','equal','error','essay','ethic',
  'event','every','exact','exist','extra','fable','faced','faith','false','fancy',
  'fatal','feast','fence','fiber','field','fifth','fifty','fight','filed','final',
  'first','fixed','flame','flash','flask','flesh','float','flood','floor','flora',
  'flour','fluid','focus','force','forge','found','frame','frank','fraud','fresh',
  'front','frost','froze','fruit','funny','games','gauge','ghost','giant','given',
  'glass','globe','gloss','glove','going','grace','grade','grain','grant','graph',
  'grasp','grass','grave','great','green','greet','grief','grind','groan','gross',
  'group','grove','grown','gruel','guard','guess','guide','guild','guile','guilt',
].slice(0, 300);

// Get today's puzzle word deterministically
export function getDailyWord(dateStr?: string): string {
  const date = dateStr ?? new Date().toISOString().slice(0, 10);
  const seed = dateSeed(date);
  const rng = seededRng(seed);
  const idx = Math.floor(rng() * WORD_LIST.length);
  return WORD_LIST[idx].toUpperCase();
}

export type LetterResult = 'correct' | 'present' | 'absent';

export function validateGuess(guess: string, answer: string): LetterResult[] {
  const g = guess.toUpperCase().split('');
  const a = answer.toUpperCase().split('');
  const result: LetterResult[] = Array(5).fill('absent');
  const answerCount: Record<string, number> = {};

  // Count letters in answer
  for (const ch of a) answerCount[ch] = (answerCount[ch] ?? 0) + 1;

  // First pass: mark correct
  for (let i = 0; i < 5; i++) {
    if (g[i] === a[i]) {
      result[i] = 'correct';
      answerCount[g[i]]--;
    }
  }

  // Second pass: mark present
  for (let i = 0; i < 5; i++) {
    if (result[i] === 'correct') continue;
    if (answerCount[g[i]] && answerCount[g[i]] > 0) {
      result[i] = 'present';
      answerCount[g[i]]--;
    }
  }

  return result;
}

export function isValidWord(word: string): boolean {
  return WORD_LIST.includes(word.toLowerCase());
}

export function getTodayString(): string {
  return new Date().toISOString().slice(0, 10);
}

// Pre-cache next 5 puzzle words for offline play
export function getUpcomingWords(count = 5): Array<{ date: string; word: string }> {
  const words = [];
  const base = new Date();
  for (let i = 1; i <= count; i++) {
    const d = new Date(base);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().slice(0, 10);
    words.push({ date: dateStr, word: getDailyWord(dateStr) });
  }
  return words;
}
