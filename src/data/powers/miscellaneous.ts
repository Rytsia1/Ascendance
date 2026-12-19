import type { PowerDefinition } from '../../types/powers';
import { addSkill } from '../../engine/stats';

export const MISCELLANEOUS_POWERS: PowerDefinition[] = [
  {
    id: 'sixth_sense',
    name: 'Danger Sixth Sense',
    category: 'miscellaneous',
    cost: 20,
    isDlcVariant: true,
    exclusiveGroup: 'sixth_sense_slot',
    summary: 'Subtle tremors, whispers, or instincts alert you moments before ambushes strike.',
    apply: (s) => {
      const originLabelMap: Record<string, string> = {
        earth: 'whispers from the earth',
        water: 'whispers from surrounding water',
        air: 'air-pressure tremors',
        light: 'photon ripple sense',
        darkness: 'shadow warnings',
        animal: 'primal animal instinct',
        time: 'future reverberations',
        mental: 'psychic danger sense',
        inventor: 'natural psychologist intuition',
      };
      s.powers.sixthSenseName =
        (s.powerOrigin && originLabelMap[s.powerOrigin]) || 'danger sixth sense';
      s.powers.sixthSenseKind =
        s.powerOrigin === 'water'
          ? 'water'
          : s.powerOrigin === 'inventor'
            ? 'psychologist'
            : s.powerOrigin === 'mental' || s.powerOrigin === 'time'
              ? 'mental'
              : 'physical';
    },
  },
  {
    id: 'discover_weak_point',
    name: 'Discover Weak Points',
    category: 'miscellaneous',
    cost: 100,
    summary: 'Instantly analyze enemy armor joints and vulnerabilities, halving enemy Armor in combat.',
    apply: (s) => {
      s.powers.hasWeakPoint = true;
    },
  },
  {
    id: 'invisibility',
    name: 'Invisibility / Shadow Cloak',
    category: 'miscellaneous',
    cost: 50,
    exclusiveGroup: 'invisibility_slot',
    summary: 'Vanish from sight to bypass security or launch devastating ambush strikes.',
    apply: (s) => {
      s.powers.invisibilityName = s.powerOrigin === 'darkness' ? 'shadow form' : 'invisibility';
    },
  },
  {
    id: 'time_rewind',
    name: 'Rewind Time',
    category: 'miscellaneous',
    cost: 120,
    summary: 'Turn back several seconds once per battle to undo a catastrophic round.',
    apply: (s) => {
      s.powers.hasTimeRewind = true;
    },
  },
  {
    id: 'dream_manipulation',
    name: 'Dream Manipulation',
    category: 'miscellaneous',
    cost: 40,
    summary: 'Slip into sleeping minds during nighttime investigations—or cloud foes with a waking nightmare haze in combat.',
    apply: (s) => {
      s.powers.hasDreamManipulation = true;
    },
  },
  {
    id: 'telepathy',
    name: 'Telepathy',
    category: 'miscellaneous',
    cost: 40,
    summary: 'Read surface thoughts mid-duel to expose armor seams & escape routes, detect lies, and investigate suspects.',
    apply: (s) => {
      s.powers.hasTelepathy = true;
    },
  },
  {
    id: 'mind_control',
    name: 'Mind Control',
    category: 'miscellaneous',
    cost: 80,
    summary: 'Override willpower to force foes to drop guard, compel weakened targets to surrender, or coerce confessions.',
    apply: (s) => {
      s.powers.hasMindControl = true;
    },
  },
  {
    id: 'emotion_manipulation',
    name: 'Emotion Manipulation',
    category: 'miscellaneous',
    cost: 50,
    summary: 'Disrupt enemy accuracy & damage with dread in combat, calm panicked witnesses, or sway tense negotiations.',
    apply: (s) => {
      s.powers.hasEmotionManipulation = true;
    },
  },
  {
    id: 'combat_reflexes',
    name: 'Superhuman Reflexes (Fighting +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'React to punches and blades a split second before they connect.',
    apply: (s) => {
      addSkill(s, 'fighting', 30, false);
    },
  },
  {
    id: 'precognition',
    name: 'Combat Precognition (Fighting +30, Marksmanship +30)',
    category: 'miscellaneous',
    cost: 60,
    summary: 'Glimpse half a heartbeat into the future to anticipate every dodge.',
    apply: (s) => {
      s.powers.hasPrecognition = true;
      addSkill(s, 'fighting', 30, false);
      addSkill(s, 'marksmanship', 30, false);
    },
  },
  {
    id: 'super_eyesight',
    name: 'Superhuman Eyesight (Marksmanship +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Spot micro-details and lock onto targets across city blocks with hawk-like clarity.',
    apply: (s) => {
      addSkill(s, 'marksmanship', 30, false);
    },
  },
  {
    id: 'incredible_aim',
    name: 'Incredible Aim (Marksmanship +30)',
    category: 'miscellaneous',
    cost: 30,
    summary:
      'Uncanny hand-eye trajectory calibration that stacks with Superhuman Eyesight (+60 combined).',
    apply: (s) => {
      addSkill(s, 'marksmanship', 30, false);
    },
  },
  {
    id: 'innate_engineering',
    name: 'Innate Engineering (Engineering +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Intuitively grasp circuits, jam enemy weapons/gear in combat, and crack electronics in investigations.',
    apply: (s) => {
      s.powers.hasInnateEngineering = true;
      addSkill(s, 'engineering', 30, false);
    },
  },
  {
    id: 'innate_biology',
    name: 'Innate Biology (First Aid +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Target armor-bypassing nerve clusters in combat, boost field triage, and analyze forensic medical clues.',
    apply: (s) => {
      s.powers.hasInnateBiology = true;
      addSkill(s, 'firstAid', 30, false);
    },
  },
  {
    id: 'materials_mastery',
    name: 'Materials Mastery (Engineering +20)',
    category: 'miscellaneous',
    cost: 20,
    summary: 'Sense structural stress to fracture enemy armor in combat and examine structural/alloy clues in investigations.',
    apply: (s) => {
      s.powers.hasMaterialsMastery = true;
      addSkill(s, 'engineering', 20, false);
    },
  },
  {
    id: 'photo_memory',
    name: 'Photographic Memory (Journalism +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Lock onto enemy fighting patterns from Round 2+ in combat and cross-reference faces & manifests in investigations.',
    apply: (s) => {
      s.powers.hasPhotoMemory = true;
      addSkill(s, 'journalism', 30, false);
    },
  },
  {
    id: 'enhanced_learning',
    name: 'Enhanced Learning (2x Skill Training)',
    category: 'miscellaneous',
    cost: 50,
    summary: 'Doubles every skill gain you earn through training, missions, and study.',
    apply: (s) => {
      s.powers.hasEnhancedLearning = true;
    },
  },
  {
    id: 'night_vision',
    name: 'See in the Dark',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Navigate blackout zones and midnight alleys as clearly as noon.',
    apply: (s) => {
      s.powers.hasNightVision = true;
    },
  },
];
