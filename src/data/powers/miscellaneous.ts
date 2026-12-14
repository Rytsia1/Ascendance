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
      };
      s.powers.sixthSenseName =
        (s.powerOrigin && originLabelMap[s.powerOrigin]) || 'danger sixth sense';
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
    summary: 'Slip into sleeping minds to extract secrets or plant subtle suggestions.',
    apply: (s) => {
      s.powers.hasDreamManipulation = true;
    },
  },
  {
    id: 'telepathy',
    name: 'Telepathy',
    category: 'miscellaneous',
    cost: 40,
    summary: 'Read surface thoughts, detect lies, and anticipate hostile intentions.',
    apply: (s) => {
      s.powers.hasTelepathy = true;
    },
  },
  {
    id: 'mind_control',
    name: 'Mind Control',
    category: 'miscellaneous',
    cost: 80,
    summary: 'Override the willpower of weak-minded guards and adversaries.',
    apply: (s) => {
      s.powers.hasMindControl = true;
    },
  },
  {
    id: 'emotion_manipulation',
    name: 'Emotion Manipulation',
    category: 'miscellaneous',
    cost: 50,
    summary: 'Calm furious crowds, spark panic, or sway tense negotiations.',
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
    name: 'Superhuman Eyesight / Aim (Marksmanship +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Lock onto targets across city blocks with uncanny precision.',
    apply: (s) => {
      addSkill(s, 'marksmanship', 30, false);
    },
  },
  {
    id: 'innate_engineering',
    name: 'Innate Engineering (Engineering +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Intuitively grasp circuits, weapons, and experimental machinery.',
    apply: (s) => {
      addSkill(s, 'engineering', 30, false);
    },
  },
  {
    id: 'innate_biology',
    name: 'Innate Biology (First Aid +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Understand cellular structure, toxins, and emergency trauma care.',
    apply: (s) => {
      addSkill(s, 'firstAid', 30, false);
    },
  },
  {
    id: 'materials_mastery',
    name: 'Materials Mastery (Engineering +20)',
    category: 'miscellaneous',
    cost: 20,
    summary: 'Sense structural stress in metals, concrete, and polymers.',
    apply: (s) => {
      addSkill(s, 'engineering', 20, false);
    },
  },
  {
    id: 'photo_memory',
    name: 'Photographic Memory (Journalism +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Recall blueprints, faces, and evidence files with total fidelity.',
    apply: (s) => {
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
