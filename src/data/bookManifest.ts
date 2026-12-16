import type { SceneChunkId } from './scenes/loader';

export type ActNumber = 1 | 2 | 3 | 4;

export interface BookChapterEntry {
  id: string;
  actNumber: ActNumber;
  chapterNumber: number; // 0 = Prologue, 1..36 = Chapters
  title: string;
  subtitle: string;
  status: 'playable' | 'planned';
  chunkId?: SceneChunkId;
  entrySceneId?: string;
  hasHubInterludeAfter?: boolean;
}

export interface BookActEntry {
  actNumber: ActNumber;
  romanNumeral: 'I' | 'II' | 'III' | 'IV';
  title: string;
  tagline: string;
  chapterRangeLabel: string;
  chapters: readonly BookChapterEntry[];
}

export const BOOK_ACTS: readonly BookActEntry[] = [
  {
    actNumber: 1,
    romanNumeral: 'I',
    title: 'Act I: Fragments of Fairfield',
    tagline: 'A latecomer awakens in a city that has lived with powers for thirteen years.',
    chapterRangeLabel: 'Prologue – Chapter 9',
    chapters: [
      {
        id: 'act1_prologue',
        actNumber: 1,
        chapterNumber: 0,
        title: 'Prologue: Before',
        subtitle: 'Growing up in Fairfield (Age 11 to 24), Breaking Day on Hollis Street, Magliblirium, and three months in the quiet.',
        status: 'playable',
        chunkId: 'prologue',
        entrySceneId: 'prologue_childhood_sky',
      },
      {
        id: 'act1_ch1',
        actNumber: 1,
        chapterNumber: 1,
        title: 'Chapter 1: Cold Rain Over East Rail',
        subtitle: 'First live patrol, Alvarez’s Bodega, Rusk "Sledge" Kovac, and Detective Halloway.',
        status: 'playable',
        chunkId: 'chapter1',
        entrySceneId: 'ch1_start',
        hasHubInterludeAfter: true,
      },
      {
        id: 'act1_ch2',
        actNumber: 1,
        chapterNumber: 2,
        title: 'Chapter 2: The Collapsing Building',
        subtitle: 'Rush-hour structural failure downtown where saving people carries an impossible price.',
        status: 'playable',
        chunkId: 'chapter2',
        entrySceneId: 'ch2_start',
      },
      {
        id: 'act1_ch3',
        actNumber: 1,
        chapterNumber: 3,
        title: 'Chapter 3: Midtown Desperation',
        subtitle: 'A cornered bank job, thin margins, and lines you swore you would not cross.',
        status: 'playable',
        chunkId: 'chapter3',
        entrySceneId: 'ch3_start',
        hasHubInterludeAfter: true,
      },
      {
        id: 'act1_ch4',
        actNumber: 1,
        chapterNumber: 4,
        title: 'Chapter 4: Quiet Dossiers',
        subtitle: 'Precinct 4 compares forensic notes while Fairfield’s evening news names your mask.',
        status: 'planned',
      },
      {
        id: 'act1_ch5',
        actNumber: 1,
        chapterNumber: 5,
        title: 'Chapter 5: Freight Line Fallout',
        subtitle: 'Spillover crews push south from Chicago along the East Rail corridors.',
        status: 'planned',
        hasHubInterludeAfter: true,
      },
      {
        id: 'act1_ch6',
        actNumber: 1,
        chapterNumber: 6,
        title: 'Chapter 6: Dinner Table Lies',
        subtitle: 'Civilian bills, family worries, and the first hairline crack in your double life.',
        status: 'planned',
      },
      {
        id: 'act1_ch7',
        actNumber: 1,
        chapterNumber: 7,
        title: 'Chapter 7: The Midwest Liaison',
        subtitle: 'The United Heroes Alliance checks in on Fairfield—without asking for your name.',
        status: 'planned',
        hasHubInterludeAfter: true,
      },
      {
        id: 'act1_ch8',
        actNumber: 1,
        chapterNumber: 8,
        title: 'Chapter 8: South Docks Blackout',
        subtitle: 'A citywide grid failure turns Fairfield’s waterfront into open territory.',
        status: 'planned',
      },
      {
        id: 'act1_ch9',
        actNumber: 1,
        chapterNumber: 9,
        title: 'Chapter 9: The Cost of Standing Still',
        subtitle: 'Act I finale: who you truly became collides with who Fairfield thinks you are.',
        status: 'planned',
        hasHubInterludeAfter: true,
      },
    ],
  },
  {
    actNumber: 2,
    romanNumeral: 'II',
    title: 'Act II: Fractured Masks',
    tagline: 'Public myth and UHA dossiers split apart as Fairfield’s stakes turn regional.',
    chapterRangeLabel: 'Chapters 10 – 18',
    chapters: [
      { id: 'act2_ch10', actNumber: 2, chapterNumber: 10, title: 'Chapter 10: Aftershocks', subtitle: 'The city remembers what happened at the docks.', status: 'planned' },
      { id: 'act2_ch11', actNumber: 2, chapterNumber: 11, title: 'Chapter 11: Borrowed Trust', subtitle: 'Allies begin demanding answers you cannot easily give.', status: 'planned', hasHubInterludeAfter: true },
      { id: 'act2_ch12', actNumber: 2, chapterNumber: 12, title: 'Chapter 12: Interstate Shadows', subtitle: 'Powered crews from outside Illinois arrive looking for leverage.', status: 'planned' },
      { id: 'act2_ch13', actNumber: 2, chapterNumber: 13, title: 'Chapter 13: Press Conference', subtitle: 'A public crisis forces your mask into live national cameras.', status: 'planned' },
      { id: 'act2_ch14', actNumber: 2, chapterNumber: 14, title: 'Chapter 14: Internal Affairs', subtitle: 'UHA oversight and Detective Halloway compare conflicting reports.', status: 'planned', hasHubInterludeAfter: true },
      { id: 'act2_ch15', actNumber: 2, chapterNumber: 15, title: 'Chapter 15: Unburied Stones', subtitle: 'Rumors of an untouched Magliblirium vein draw desperate hands.', status: 'planned' },
      { id: 'act2_ch16', actNumber: 2, chapterNumber: 16, title: 'Chapter 16: Collateral', subtitle: 'Someone close to your civilian life pays for a choice you made masked.', status: 'planned' },
      { id: 'act2_ch17', actNumber: 2, chapterNumber: 17, title: 'Chapter 17: No Clean Hands', subtitle: 'Every faction offers a deal—each one costs a piece of your code.', status: 'planned', hasHubInterludeAfter: true },
      { id: 'act2_ch18', actNumber: 2, chapterNumber: 18, title: 'Chapter 18: Breakwater', subtitle: 'Act II finale: the mask cracks under pressure.', status: 'planned' },
    ],
  },
  {
    actNumber: 3,
    romanNumeral: 'III',
    title: 'Act III: The Seven-Year Shadow',
    tagline: 'Seven years of silence break, and long-buried debts come due.',
    chapterRangeLabel: 'Chapters 19 – 27',
    chapters: [
      { id: 'act3_ch19', actNumber: 3, chapterNumber: 19, title: 'Chapter 19: Static on the Wire', subtitle: 'Old whispers about Knightmare resurface in the Midwest.', status: 'planned' },
      { id: 'act3_ch20', actNumber: 3, chapterNumber: 20, title: 'Chapter 20: Redacted History', subtitle: 'What really fell thirteen years ago refuses to stay quiet.', status: 'planned', hasHubInterludeAfter: true },
      { id: 'act3_ch21', actNumber: 3, chapterNumber: 21, title: 'Chapter 21: Bitter Allegiance', subtitle: 'Former enemies become uncomfortable options.', status: 'planned' },
      { id: 'act3_ch22', actNumber: 3, chapterNumber: 22, title: 'Chapter 22: The Long Grudge', subtitle: 'Vengeance ceases to be an abstraction and puts a name on the table.', status: 'planned' },
      { id: 'act3_ch23', actNumber: 3, chapterNumber: 23, title: 'Chapter 23: Divided Alliance', subtitle: 'The UHA faces fractures from within as panic spreads.', status: 'planned', hasHubInterludeAfter: true },
      { id: 'act3_ch24', actNumber: 3, chapterNumber: 24, title: 'Chapter 24: Siege on Fairfield', subtitle: 'Fairfield City stops being a quiet suburb outside Chicago.', status: 'planned' },
      { id: 'act3_ch25', actNumber: 3, chapterNumber: 25, title: 'Chapter 25: Unmasked Truth', subtitle: 'Keeping your two lives apart becomes nearly impossible.', status: 'planned' },
      { id: 'act3_ch26', actNumber: 3, chapterNumber: 26, title: 'Chapter 26: The Price of Mercy', subtitle: 'Spared foes and broken rivals return to collect.', status: 'planned', hasHubInterludeAfter: true },
      { id: 'act3_ch27', actNumber: 3, chapterNumber: 27, title: 'Chapter 27: Nightfall', subtitle: 'Act III finale: the shadow of Knightmare reaches your doorstep.', status: 'planned' },
    ],
  },
  {
    actNumber: 4,
    romanNumeral: 'IV',
    title: 'Act IV: Ascendance',
    tagline: 'Everything you protected, stole, or sacrificed converges on the final reckoning.',
    chapterRangeLabel: 'Chapters 28 – 36',
    chapters: [
      { id: 'act4_ch28', actNumber: 4, chapterNumber: 28, title: 'Chapter 28: Ashes & Iron', subtitle: 'Fairfield takes stock after the storm breaks.', status: 'planned' },
      { id: 'act4_ch29', actNumber: 4, chapterNumber: 29, title: 'Chapter 29: Line in the Concrete', subtitle: 'Decide who still stands beside you when the masks come off.', status: 'planned' },
      { id: 'act4_ch30', actNumber: 4, chapterNumber: 30, title: 'Chapter 30: Last Quiet Evening', subtitle: 'One final breath with whatever remains of your civilian life.', status: 'planned', hasHubInterludeAfter: true },
      { id: 'act4_ch31', actNumber: 4, chapterNumber: 31, title: 'Chapter 31: Global Stage', subtitle: 'The crisis spills beyond Fairfield into the UHA’s full theater.', status: 'planned' },
      { id: 'act4_ch32', actNumber: 4, chapterNumber: 32, title: 'Chapter 32: Reckoning of Blood', subtitle: 'Confront the ultimate cost of vengeance versus restraint.', status: 'planned' },
      { id: 'act4_ch33', actNumber: 4, chapterNumber: 33, title: 'Chapter 33: The Verdict', subtitle: 'Fairfield’s citizens and the UHA pass their final judgment on your name.', status: 'planned', hasHubInterludeAfter: true },
      { id: 'act4_ch34', actNumber: 4, chapterNumber: 34, title: 'Chapter 34: Fracture Point', subtitle: 'The climactic confrontation where power alone will not be enough.', status: 'planned' },
      { id: 'act4_ch35', actNumber: 4, chapterNumber: 35, title: 'Chapter 35: What Remains', subtitle: 'Walk out of the rubble and pay the final price of your choices.', status: 'planned' },
      { id: 'act4_ch36', actNumber: 4, chapterNumber: 36, title: 'Chapter 36: Ascendance', subtitle: 'Epilogue: the legacy you leave on Fairfield City and the world.', status: 'planned' },
    ],
  },
];

export const ALL_BOOK_CHAPTERS: readonly BookChapterEntry[] = BOOK_ACTS.flatMap((a) => a.chapters);

export function getActByNumber(actNumber: number): BookActEntry {
  return BOOK_ACTS.find((a) => a.actNumber === actNumber) ?? BOOK_ACTS[0];
}

export function getChapterEntry(chapterNumber: number): BookChapterEntry | undefined {
  return ALL_BOOK_CHAPTERS.find((c) => c.chapterNumber === chapterNumber);
}

export function formatActChapterKicker(actNumber: number, chapterNumber: number): string {
  const act = getActByNumber(actNumber);
  if (chapterNumber <= 0) {
    return `ACT ${act.romanNumeral} · PROLOGUE`;
  }
  return `ACT ${act.romanNumeral} · CHAPTER ${chapterNumber}`;
}
