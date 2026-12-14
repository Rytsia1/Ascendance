import React from 'react';

export const AttributeGuideTab: React.FC = () => (
  <section className="stats-section story-prose">
    <h3>Understanding Core Attributes</h3>
    <p>
      <strong>STRENGTH:</strong> Governs bare-handed and melee weapon damage. 6–9 is average human;
      21–30 is Olympic Athlete; 31–50 lifts multi-ton vehicles; 71+ reaches Titan class.
    </p>
    <p>
      <strong>AGILITY:</strong> Governs evasion in combat, acrobatics, and firearm damage. High
      agility lets you weave through gunfire and avoid enemy blows completely.
    </p>
    <p>
      <strong>ENDURANCE:</strong> Determines your Maximum Health (<code>ENDURANCE × 4</code>) and
      stamina under sustained punishment.
    </p>
    <p>
      <strong>INTELLIGENCE:</strong> Unlocks Inventor powers (INT 20–60), Apartment Workshop
      crafting blueprints, faster day-job completion, and investigative breakthroughs.
    </p>
    <p>
      <strong>PSYCHE:</strong> Strengthens telekinetic damage, mental resistance, and high-stakes
      intimidation or parley checks.
    </p>
  </section>
);
