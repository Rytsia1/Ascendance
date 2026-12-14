import type { PowerDefinition } from '../../types/powers';
import { addAttribute } from '../../engine/stats';

export const MOVEMENT_POWERS: PowerDefinition[] = [
  {
    id: 'swim',
    name: 'Aquatic Propulsion',
    category: 'movement',
    cost: 30,
    isDlcVariant: true,
    nonInventorOnly: true,
    summary: 'Swim at astonishing speeds through harbor waters and subterranean channels.',
    apply: (s) => {
      s.powers.hasSwim = true;
    },
  },
  {
    id: 'wall_crawl',
    name: 'Wall-Crawling',
    category: 'movement',
    cost: 20,
    nonInventorOnly: true,
    summary: 'Scale sheer skyscrapers and leap between rooftops with effortless grip.',
    apply: (s) => {
      s.powers.hasWallClimb = true;
      if (!s.powers.hasFlight && !s.powers.hasTeleport && !s.powers.hasWebSling) {
        s.powers.propulsionVerb = 'scale the nearest tower and bound across rooftops';
      }
    },
  },
  {
    id: 'inventor_wall_crawl',
    name: 'Mag-Grip Climbing System',
    category: 'movement',
    cost: 20,
    inventorOnly: true,
    minIntelligence: 20,
    summary: 'Electromagnetic pads built into your gloves and boots let you climb vertical surfaces.',
    mechanicNote: 'Requires INT 20+.',
    apply: (s) => {
      s.powers.hasWallClimb = true;
      if (!s.powers.hasFlight) {
        s.powers.propulsionVerb = 'engage your mag-grips and scale the facade';
      }
    },
  },
  {
    id: 'flight',
    name: 'Flight',
    category: 'movement',
    cost: 40,
    exclusiveGroup: 'flight_slot',
    nonInventorOnly: true,
    summary: 'Soar freely above the Fairfield City skyline at high speed.',
    apply: (s) => {
      s.powers.hasFlight = true;
      s.powers.propulsionVerb = 'launch into the sky and fly';
    },
  },
  {
    id: 'wings',
    name: 'Wings',
    category: 'movement',
    cost: 40,
    exclusiveGroup: 'flight_slot',
    nonInventorOnly: true,
    summary: 'Powerful wings sprout from your back, letting you glide and fly across the city.',
    apply: (s) => {
      s.powers.hasFlight = true;
      s.powers.propulsionVerb = 'spread your wings and soar';
    },
  },
  {
    id: 'inventor_flight',
    name: 'Thruster Flight System',
    category: 'movement',
    cost: 40,
    exclusiveGroup: 'flight_slot',
    inventorOnly: true,
    minIntelligence: 40,
    summary: 'Compact micro-turbine thrusters allow sustained urban flight.',
    mechanicNote: 'Requires INT 40+.',
    apply: (s) => {
      s.powers.hasFlight = true;
      s.powers.propulsionVerb = 'ignite your thrusters and streak through the air';
    },
  },
  {
    id: 'web_sling',
    name: 'Web-Slinging',
    category: 'movement',
    cost: 40,
    nonInventorOnly: true,
    summary: 'Project high-tensile bio-silk lines to swing rapidly through urban canyons.',
    apply: (s) => {
      s.powers.hasWebSling = true;
      if (!s.powers.hasFlight && !s.powers.hasTeleport) {
        s.powers.propulsionVerb = 'fire twin silk lines and swing between towers';
      }
    },
  },
  {
    id: 'teleportation',
    name: 'Teleportation',
    category: 'movement',
    cost: 50,
    nonInventorOnly: true,
    summary: 'Blink instantaneously to any spot you can see or clearly remember.',
    mechanicNote: 'Cramped environments limit combat teleporting, but it excels in infiltration.',
    apply: (s) => {
      s.powers.hasTeleport = true;
      s.powers.propulsionVerb = 'fold space and blink across the district';
    },
  },
  {
    id: 'super_jump',
    name: 'Acrobatic Super-Leaps (AGI +60)',
    category: 'movement',
    cost: 180,
    exclusiveGroup: 'agi_boost',
    nonInventorOnly: true,
    summary: 'Perform impossible leaps across blocks and evade fire with dazzling acrobatics.',
    apply: (s) => {
      addAttribute(s, 'agility', 60);
      if (!s.powers.hasFlight && !s.powers.hasTeleport) {
        s.powers.propulsionVerb = 'vault across rooftops in massive bounds';
      }
    },
  },
  {
    id: 'speed_x2',
    name: 'Super Speed x2',
    category: 'movement',
    cost: 60,
    exclusiveGroup: 'speed_slot',
    nonInventorOnly: true,
    summary: 'Move at twice peak human velocity and unleash rapid multi-strike flurries.',
    mechanicNote: 'Unlocks Speed Flurry combat attack (x2 multiplier).',
    apply: (s) => {
      s.powers.speedMultiplier = 2;
      if (s.powers.propulsionVerb === 'sprint') {
        s.powers.propulsionVerb = 'blur down the avenue at superhuman speed';
      }
    },
  },
  {
    id: 'speed_x4',
    name: 'Super Speed x4',
    category: 'movement',
    cost: 120,
    exclusiveGroup: 'speed_slot',
    nonInventorOnly: true,
    summary: 'Outrun pursuit vehicles and overwhelm opponents with fourfold strike speed.',
    mechanicNote: 'Unlocks Speed Flurry combat attack (x4 multiplier).',
    apply: (s) => {
      s.powers.speedMultiplier = 4;
      if (s.powers.propulsionVerb === 'sprint') {
        s.powers.propulsionVerb = 'tear through traffic as a living streak';
      }
    },
  },
  {
    id: 'speed_x8',
    name: 'Super Speed x8',
    category: 'movement',
    cost: 240,
    exclusiveGroup: 'speed_slot',
    nonInventorOnly: true,
    summary: 'Move faster than the eye can track—nearly unstoppable in open terrain.',
    mechanicNote: 'Unlocks Speed Flurry combat attack (x8 multiplier).',
    apply: (s) => {
      s.powers.speedMultiplier = 8;
      if (s.powers.propulsionVerb === 'sprint') {
        s.powers.propulsionVerb = 'shatter the wind in a supersonic blur';
      }
    },
  },
];
