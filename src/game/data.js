// Auto-ported 1:1 from original data.py — zero feature or stat loss

export const AUGMENT_POOL = [
  {
    "id": "cryo_catalyst",
    "name": "CRYO-CATALYST PROTOCOL",
    "desc": "Chilled foes take +40% bonus damage from all sources.",
    "icon": [
      0,
      240,
      255
    ]
  },
  {
    "id": "superconductors",
    "name": "SUPERCONDUCTOR HEAT SINKS",
    "desc": "Merged hybrid towers accumulate 40% less Heat and cool 50% faster.",
    "icon": [
      120,
      240,
      255
    ]
  },
  {
    "id": "kinetic_penetrator",
    "name": "APFS-SABOT KINETIC CORES",
    "desc": "Kinetic & bullet projectiles ignore 50% armor and deal +25% DMG.",
    "icon": [
      175,
      85,
      255
    ]
  },
  {
    "id": "nanite_siphon",
    "name": "NANITE RECOVERY MATRIX",
    "desc": "Base Core regenerates +1 HP upon surviving each wave. Max Core HP +5.",
    "icon": [
      0,
      255,
      140
    ]
  },
  {
    "id": "overdrive_battery",
    "name": "TACTICAL CAPACITOR ARRAY",
    "desc": "Reduces Age Tactical Super-Ability cooldowns by 35%.",
    "icon": [
      255,
      235,
      20
    ]
  },
  {
    "id": "bounty_subroutine",
    "name": "BOUNTY HARVESTER DAEMON",
    "desc": "Earn +30% bonus Credits upon destroying Elite and Boss tier hostiles.",
    "icon": [
      255,
      210,
      45
    ]
  }
];

export const CATALYST_SPEC = {
  "name": "Prismatic Catalyst",
  "cost": 60,
  "range": 115,
  "cooldown": 30,
  "damage": 18,
  "color": [
    245,
    250,
    255
  ],
  "sfx": "arcane_spark",
  "role": "Wildcard",
  "limit": 4,
  "desc": "WILDCARD NODE: Can merge with ANY node of equal level!"
};

export const TIMELINE_ANOMALIES = [
  {
    "id": "SOLAR_FLARE",
    "name": "ANOMALY: SOLAR FLARE",
    "tag": "Atmospheric Thermal Surge",
    "color": [
      255,
      115,
      0
    ],
    "effects": [
      "Thermal, Fire, and Napalm damage is amplified by +60%.",
      "Tower heatsinks cool 25% slower due to ambient radiation.",
      "Ground scorch hazards burn for 40% longer duration."
    ],
    "tactics": "Capitalize with Greek Fire, Fire Basins, and Napalm Bunkers. Watch out for rapid overheat on high-cadence merged towers!"
  },
  {
    "id": "CRYO_MIST",
    "name": "ANOMALY: CRYO-MIST WAVE",
    "tag": "Absolute Sub-Zero Vapor",
    "color": [
      0,
      240,
      255
    ],
    "effects": [
      "All hostiles are chilled, reducing movement speed by -15%.",
      "Freeze buildup thresholds cut in half across all towers.",
      "Shatter damage radius widened to affect clustered swarms."
    ],
    "tactics": "Prime time for massive Shatter bursts. Combine persistent chill with heavy artillery for wipeout damage."
  },
  {
    "id": "GRAVITY_FLUX",
    "name": "ANOMALY: GRAVITY FLUX",
    "tag": "Localized Spacetime Compression",
    "color": [
      175,
      85,
      255
    ],
    "effects": [
      "Kinetic & bullet projectiles gain +1 Pierce and +20% velocity.",
      "Heavy artillery shells deal +35% larger shockwave radius.",
      "Slow ground traps last 30% longer on compressed roads."
    ],
    "tactics": "Line up straight roadways with Ballistas, Miniguns, and Sniper Posts to pierce deep through advancing ranks."
  },
  {
    "id": "CHRONO_SURGE",
    "name": "ANOMALY: TEMPORAL ACCELERATION",
    "tag": "Timeline Drift Hyper-Cadence",
    "color": [
      255,
      210,
      45
    ],
    "effects": [
      "All defensive structures attack +25% faster.",
      "Hostile movement velocity increased by +15%.",
      "Ability cooldown meters charge 30% faster."
    ],
    "tactics": "A high-stakes DPS check. Buffer towers with rapid repeaters will shred, but fast scouts can sneak past single-shot cannons."
  },
  {
    "id": "NANITE_FOG",
    "name": "ANOMALY: CORROSIVE ATMOSPHERE",
    "tag": "Flesh-Eating Micro-Swarm",
    "color": [
      0,
      255,
      140
    ],
    "effects": [
      "Acid, Caustic, and Slag corrosion duration doubled (240 ticks).",
      "Hostile innate armor rating is globally stripped by 30%.",
      "Corrosion damage ticks trigger mini-staggers on armored foes."
    ],
    "tactics": "Deploy Alchemist Labs, Cauldron Vats, and Nanite Cloud Rigs early. Follow up with Kinetic fire to rip through soft targets."
  }
];

export const DOODLE_NOTEBOOK_EVENTS = [
  {
    "id": "COFFEE_RINGS",
    "name": "DESK HAZARD: COFFEE MUG STAIN",
    "tag": "Viscous Dark Roast Spill",
    "color": [
      165,
      110,
      65
    ],
    "effects": [
      "All advancing sketch units slowed by -20%.",
      "Ink puddle hazard duration extended by +40%."
    ],
    "tactics": "Capitalize on the global slow to cluster enemies into dense groups for Block Eraser and Drafting Compass area attacks."
  },
  {
    "id": "GRAPHITE_DUST",
    "name": "DESK HAZARD: PENCIL SHAVINGS",
    "tag": "Sharpened Graphite Residue",
    "color": [
      130,
      140,
      155
    ],
    "effects": [
      "Sharp graphite debris deals continuous friction damage to all marching ground foes.",
      "HB Pencil and Ruler Launcher attack +15% faster."
    ],
    "tactics": "Rely on sharpened kinetic graphite fire to quickly rip through advancing ranks softened by the shavings."
  },
  {
    "id": "PAGE_CRUMPLE",
    "name": "DESK HAZARD: DOG-EARED PAGE FOLD",
    "tag": "Creased Spacetime Distortion",
    "color": [
      215,
      185,
      70
    ],
    "effects": [
      "All stationery defense towers attack +25% faster.",
      "Hostile sketch movement speed increased by +15%."
    ],
    "tactics": "High-cadence repeaters like the Clip Gatling and Highlighter melt beam will shred enemies before they cross the crease."
  },
  {
    "id": "RED_CORRECTION",
    "name": "DESK HAZARD: TEACHER'S RED PEN",
    "tag": "Harsh Marginal Annotations",
    "color": [
      210,
      45,
      55
    ],
    "effects": [
      "Piercing and kinetic needle damage amplified by +35%.",
      "Elite and boss hostiles take additional stagger damage."
    ],
    "tactics": "Position Ruler Launchers along straight paths to maximize devastating linear armor penetration."
  }
];

export const REACTION_COMBOS = [
  {
    "id": "SHATTER",
    "name": "CRYO-SHATTER COMBINATION",
    "tag": "Elemental Burst: Freeze + Thermal",
    "color": [
      0,
      240,
      255
    ],
    "trigger": "Hit a Chilled enemy with any Thermal, Burn, Fire, or Slag projectile.",
    "effects": [
      "+60% incoming damage multiplier on the triggering hit.",
      "True Max HP Burst: +3% on standard/elites, +0.8% on bosses.",
      "Damage cap: Chunk capped at 2x incoming damage.",
      "Instantly clears chill and applies 45-frame internal cooldown."
    ],
    "towers": "Tar Pit / Cryo Injector / Aurora Prism  +  Fire Basin / Greek Fire / Sinfire Pyre"
  },
  {
    "id": "CORROSION",
    "name": "CAUSTIC ARMOR STRIP",
    "tag": "Degradation: Acid + Kinetic Penetration",
    "color": [
      0,
      255,
      140
    ],
    "trigger": "Drench targets in Acid, Caustic brew, or molten Slag.",
    "effects": [
      "Target base armor rating reduced by 50% for 140 ticks.",
      "While corroded, all incoming Kinetic damage deals +30% flat damage.",
      "Stacks multiplicatively with the APFS-Sabot Kinetic Cores augment."
    ],
    "towers": "Alchemist Lab / Mercury Siphon / Nanite Cloud  +  Ballista / Gatling / Halo Repeater"
  },
  {
    "id": "EMP_STRIP",
    "name": "EMP SHIELD VAPORIZATION",
    "tag": "Disruption: Energy Pulse vs Shields",
    "color": [
      60,
      175,
      255
    ],
    "trigger": "Hit energy-shielded foes with EMP Disrupter or Shadow Marionette pulses.",
    "effects": [
      "Instantly vaporizes 100% of current enemy Energy Shields.",
      "Bypasses shield absorption completely, exposing raw health.",
      "Inflicts a 2-second tech disruption preventing special boss charges."
    ],
    "towers": "EMP Disrupter / Cyber Jammer / Shadow Marionette  +  Any physical battery"
  },
  {
    "id": "VORTEX_CLUSTER",
    "name": "SINGULARITY GRAVITY WELL",
    "tag": "Spatial Cluster: Vortex + Splash Artillery",
    "color": [
      175,
      85,
      255
    ],
    "trigger": "Deploy Singularity Black Hole or Divine Singularity along winding choke-points.",
    "effects": [
      "Drags all enemies within 130px radius into the epicenter.",
      "Deals continuous true ticking damage while clustering targets.",
      "Maximizes splash efficiency for area payloads."
    ],
    "towers": "Singularity Event Horizon / Divine Singularity  +  Siege Mortar / Brimstone Mortar / Sanctified Mortar"
  },
  {
    "id": "FUSION_SYNTHESIS",
    "name": "TRANSCENDENT FUSION SYNTHESIS",
    "tag": "Engineering: Dual & Tri-Core Merging",
    "color": [
      255,
      210,
      45
    ],
    "trigger": "Press [M] in Era 7 to fuse two fully invested towers together.",
    "effects": [
      "Inherits all weapon traits, splash radii, and roles into one single node.",
      "Retains 100% of invested credit value across all combined towers.",
      "Creates hybrid firing solutions."
    ],
    "towers": "Final Era Arsenal (Combine any compatible archetypes up to Tier 3)"
  }
];

export const COMMON_AGES = [
  {
    "name": "STONE AGE",
    "bg_color": [
      34,
      28,
      22
    ],
    "path_color": [
      70,
      52,
      36
    ],
    "border_color": [
      45,
      34,
      24
    ],
    "ui_accent": [
      215,
      135,
      60
    ],
    "ability_name": "METEOR STRIKE",
    "ability_desc": "Calls down a celestial burning rock on target.",
    "ability_cost": 80,
    "path": [
      [
        0,
        3
      ],
      [
        7,
        3
      ],
      [
        7,
        10
      ],
      [
        14,
        10
      ],
      [
        14,
        15
      ],
      [
        21,
        15
      ]
    ],
    "towers": {
      "flint_quarry": {
        "name": "Flint Quarry",
        "cost": 90,
        "range": 50,
        "cooldown": 180,
        "damage": 0,
        "income": 14,
        "limit": 3,
        "color": [
          215,
          185,
          70
        ],
        "sfx": "bone_crack",
        "role": "Economy",
        "desc": "Mines amber nodules, yielding +14 Credits every 3s during waves."
      },
      "rock_thrower": {
        "name": "Rock Thrower",
        "cost": 75,
        "range": 125,
        "cooldown": 42,
        "damage": 28,
        "limit": 6,
        "color": [
          160,
          140,
          120
        ],
        "sfx": "rock_throw",
        "role": "Kinetic",
        "desc": "Lobs heavy stone boulders."
      },
      "tar_pit": {
        "name": "Tar Pit",
        "cost": 90,
        "range": 95,
        "cooldown": 48,
        "damage": 14,
        "limit": 4,
        "color": [
          45,
          38,
          32
        ],
        "sfx": "tar_bubble",
        "slow": 0.55,
        "splash": 35,
        "role": "Slow",
        "desc": "Bubbling tar slows ground foes."
      },
      "slinger": {
        "name": "Slinger",
        "cost": 60,
        "range": 110,
        "cooldown": 18,
        "damage": 10,
        "limit": 6,
        "color": [
          190,
          160,
          110
        ],
        "sfx": "sling_whistle",
        "role": "Rapid",
        "desc": "Fast leather-sling skirmisher."
      },
      "shaman_totem": {
        "name": "Shaman Totem",
        "cost": 110,
        "range": 100,
        "cooldown": 999,
        "damage": 0,
        "limit": 2,
        "color": [
          215,
          135,
          60
        ],
        "sfx": "shaman_chant",
        "role": "Buffer",
        "desc": "Aura buffs nearby towers by +30% speed."
      },
      "spear_hurler": {
        "name": "Spear Hurler",
        "cost": 85,
        "range": 130,
        "cooldown": 34,
        "damage": 24,
        "limit": 6,
        "color": [
          145,
          105,
          75
        ],
        "sfx": "spear_throw",
        "pierce": true,
        "role": "Piercing",
        "desc": "Hurls wooden spears through targets."
      },
      "fire_pit": {
        "name": "Fire Basin",
        "cost": 95,
        "range": 90,
        "cooldown": 44,
        "damage": 24,
        "limit": 5,
        "color": [
          230,
          95,
          35
        ],
        "sfx": "fire_whoosh",
        "splash": 35,
        "role": "Burn",
        "desc": "Fires burning embers that scorch path."
      },
      "bone_hurler": {
        "name": "Bone Smasher",
        "cost": 120,
        "range": 140,
        "cooldown": 52,
        "damage": 56,
        "limit": 4,
        "color": [
          210,
          205,
          195
        ],
        "sfx": "bone_crack",
        "role": "Heavy",
        "desc": "Throws massive horns dealing heavy blunt damage."
      }
    },
    "enemies": {
      "scout": {
        "name": "Wild Raptor",
        "hp": 75,
        "speed": 2.4,
        "reward": 8,
        "color": [
          180,
          120,
          80
        ],
        "size": 13
      },
      "warrior": {
        "name": "Neanderthal",
        "hp": 180,
        "speed": 1.3,
        "reward": 16,
        "color": [
          150,
          80,
          50
        ],
        "size": 15
      },
      "boss": {
        "name": "War Mammoth",
        "hp": 1300,
        "speed": 0.65,
        "reward": 120,
        "color": [
          110,
          70,
          50
        ],
        "size": 25,
        "boss_type": "crush"
      }
    }
  },
  {
    "name": "CLASSICAL AGE",
    "bg_color": [
      38,
      30,
      24
    ],
    "path_color": [
      145,
      130,
      100
    ],
    "border_color": [
      195,
      165,
      105
    ],
    "ui_accent": [
      235,
      180,
      50
    ],
    "ability_name": "HELIOS EMBRACE",
    "ability_desc": "Calls blinding solar fury searing all roads.",
    "ability_cost": 90,
    "path": [
      [
        0,
        14
      ],
      [
        5,
        14
      ],
      [
        5,
        4
      ],
      [
        16,
        4
      ],
      [
        16,
        12
      ],
      [
        21,
        12
      ]
    ],
    "towers": {
      "mint_press": {
        "name": "Treasury Mint",
        "cost": 125,
        "range": 50,
        "cooldown": 180,
        "damage": 0,
        "income": 20,
        "limit": 3,
        "color": [
          255,
          210,
          45
        ],
        "sfx": "bell_chime",
        "role": "Economy",
        "desc": "Strikes silver drachmas, generating +20 Credits every 3s during waves."
      },
      "phalanx_post": {
        "name": "Phalanx Post",
        "cost": 85,
        "range": 115,
        "cooldown": 28,
        "damage": 22,
        "limit": 6,
        "color": [
          215,
          160,
          60
        ],
        "sfx": "spear_throw",
        "pierce": true,
        "role": "Piercing",
        "desc": "Launches synchronized bronze sarissas."
      },
      "greek_fire": {
        "name": "Greek Fire Vat",
        "cost": 115,
        "range": 95,
        "cooldown": 40,
        "damage": 32,
        "limit": 5,
        "color": [
          245,
          110,
          20
        ],
        "sfx": "fire_whoosh",
        "splash": 40,
        "role": "Caustic",
        "desc": "Unquenchable siphon flame that weakens armor."
      },
      "helios_mirror": {
        "name": "Helios Mirror",
        "cost": 130,
        "range": 140,
        "cooldown": 1,
        "damage": 5.5,
        "limit": 4,
        "color": [
          255,
          235,
          70
        ],
        "sfx": "solar_ray",
        "role": "Solar",
        "desc": "Archimedes heat ray focusing ramping beam."
      },
      "scorpio_ballista": {
        "name": "Scorpio Battery",
        "cost": 110,
        "range": 165,
        "cooldown": 38,
        "damage": 54,
        "limit": 5,
        "color": [
          180,
          130,
          70
        ],
        "sfx": "ballista_thud",
        "role": "Kinetic",
        "desc": "Pinpoint torsion crossbow."
      },
      "zeus_shrine": {
        "name": "Zeus Altar",
        "cost": 140,
        "range": 120,
        "cooldown": 44,
        "damage": 42,
        "limit": 4,
        "color": [
          140,
          220,
          255
        ],
        "sfx": "tesla_zap",
        "role": "Shock",
        "desc": "Summons chaining crackling thunderbolts."
      },
      "war_horn": {
        "name": "Athenian Horn",
        "cost": 105,
        "range": 105,
        "cooldown": 999,
        "damage": 0,
        "limit": 2,
        "color": [
          235,
          195,
          80
        ],
        "sfx": "guard_shout",
        "role": "Buffer",
        "desc": "Inspires towers with +25% range and speed."
      }
    },
    "enemies": {
      "scout": {
        "name": "Spartan Runner",
        "hp": 110,
        "speed": 2.6,
        "reward": 11,
        "color": [
          215,
          120,
          60
        ],
        "size": 13
      },
      "warrior": {
        "name": "Centurion",
        "hp": 290,
        "speed": 1.25,
        "reward": 22,
        "color": [
          195,
          165,
          85
        ],
        "size": 16,
        "armor": 0.2
      },
      "boss": {
        "name": "Mythic Minotaur",
        "hp": 2100,
        "speed": 0.7,
        "reward": 140,
        "color": [
          140,
          70,
          40
        ],
        "size": 26,
        "boss_type": "minotaur"
      }
    }
  },
  {
    "name": "MEDIEVAL AGE",
    "bg_color": [
      24,
      38,
      28
    ],
    "path_color": [
      90,
      95,
      100
    ],
    "border_color": [
      60,
      65,
      70
    ],
    "ui_accent": [
      220,
      185,
      45
    ],
    "ability_name": "ARROW VOLLEY",
    "ability_desc": "Saturates sector with steel-tipped bodkin arrows.",
    "ability_cost": 100,
    "path": [
      [
        0,
        4
      ],
      [
        7,
        4
      ],
      [
        7,
        9
      ],
      [
        2,
        9
      ],
      [
        2,
        14
      ],
      [
        13,
        14
      ],
      [
        13,
        5
      ],
      [
        21,
        5
      ]
    ],
    "towers": {
      "guild_hall": {
        "name": "Merchant Guild",
        "cost": 150,
        "range": 50,
        "cooldown": 180,
        "damage": 0,
        "income": 26,
        "limit": 3,
        "color": [
          240,
          195,
          60
        ],
        "sfx": "bell_chime",
        "role": "Economy",
        "desc": "Levies trade tariffs, generating +26 Credits every 3s during waves."
      },
      "catapult": {
        "name": "Catapult",
        "cost": 130,
        "range": 155,
        "cooldown": 58,
        "damage": 75,
        "limit": 4,
        "color": [
          139,
          90,
          43
        ],
        "sfx": "catapult_creak",
        "splash": 50,
        "role": "Splash",
        "desc": "Siege payload dealing area damage."
      },
      "wizard_spire": {
        "name": "Wizard Spire",
        "cost": 150,
        "range": 135,
        "cooldown": 42,
        "damage": 52,
        "limit": 4,
        "color": [
          145,
          75,
          215
        ],
        "sfx": "arcane_spark",
        "pierce": true,
        "role": "Arcane",
        "desc": "Piercing arcane lightning bolts."
      },
      "archer_tower": {
        "name": "Archer Tower",
        "cost": 90,
        "range": 140,
        "cooldown": 18,
        "damage": 16,
        "limit": 6,
        "color": [
          70,
          125,
          80
        ],
        "sfx": "bow_twang",
        "role": "Rapid",
        "desc": "High cadence bodkin bowmen."
      },
      "ballista": {
        "name": "Heavy Ballista",
        "cost": 140,
        "range": 190,
        "cooldown": 64,
        "damage": 95,
        "limit": 4,
        "color": [
          160,
          130,
          80
        ],
        "sfx": "ballista_thud",
        "pierce": true,
        "role": "Piercing",
        "desc": "Heavy bolt that rips through armor."
      },
      "boiling_oil": {
        "name": "Cauldron Vat",
        "cost": 120,
        "range": 85,
        "cooldown": 44,
        "damage": 38,
        "limit": 4,
        "color": [
          75,
          60,
          45
        ],
        "sfx": "oil_splash",
        "slow": 0.4,
        "splash": 30,
        "role": "Caustic",
        "desc": "Pours scalding pitch that weakens armor."
      },
      "cross_guard": {
        "name": "Garrison Post",
        "cost": 110,
        "range": 105,
        "cooldown": 999,
        "damage": 0,
        "limit": 2,
        "color": [
          180,
          50,
          45
        ],
        "sfx": "guard_shout",
        "role": "Buffer",
        "desc": "Fortified garrison granting +20% damage aura."
      },
      "alchemist": {
        "name": "Alchemist Lab",
        "cost": 135,
        "range": 125,
        "cooldown": 36,
        "damage": 32,
        "limit": 4,
        "color": [
          50,
          160,
          90
        ],
        "sfx": "potion_shatter",
        "splash": 40,
        "role": "Acid",
        "desc": "Corrosive flask shattering into acid pools."
      },
      "bell_tower": {
        "name": "War Belfry",
        "cost": 160,
        "range": 130,
        "cooldown": 55,
        "damage": 38,
        "limit": 3,
        "color": [
          210,
          175,
          80
        ],
        "sfx": "bell_chime",
        "slow": 0.65,
        "splash": 55,
        "role": "Sonic",
        "desc": "Rings consecrated bell stunning hostiles."
      }
    },
    "enemies": {
      "scout": {
        "name": "Crossbowman",
        "hp": 160,
        "speed": 2.1,
        "reward": 14,
        "color": [
          120,
          150,
          180
        ],
        "size": 13
      },
      "warrior": {
        "name": "Armored Knight",
        "hp": 420,
        "speed": 1.2,
        "reward": 28,
        "color": [
          190,
          200,
          210
        ],
        "size": 16,
        "armor": 0.25
      },
      "boss": {
        "name": "Battering Ram",
        "hp": 2800,
        "speed": 0.55,
        "reward": 170,
        "color": [
          100,
          60,
          40
        ],
        "size": 26,
        "boss_type": "ram"
      }
    }
  }
];

export const TECH_AGES = [
  {
    "name": "INDUSTRIAL AGE",
    "bg_color": [
      32,
      30,
      32
    ],
    "path_color": [
      50,
      46,
      44
    ],
    "border_color": [
      120,
      75,
      45
    ],
    "ui_accent": [
      215,
      110,
      35
    ],
    "ability_name": "DYNAMITE SALVO",
    "ability_desc": "Detonates explosive cordite dynamite charges.",
    "ability_cost": 120,
    "path": [
      [
        0,
        1
      ],
      [
        19,
        1
      ],
      [
        19,
        7
      ],
      [
        3,
        7
      ],
      [
        3,
        13
      ],
      [
        17,
        13
      ],
      [
        17,
        16
      ],
      [
        21,
        16
      ]
    ],
    "towers": {
      "oil_derrick": {
        "name": "Oil Derrick",
        "cost": 180,
        "range": 50,
        "cooldown": 180,
        "damage": 0,
        "income": 36,
        "limit": 3,
        "color": [
          220,
          160,
          50
        ],
        "sfx": "steam_hiss",
        "role": "Economy",
        "desc": "Pumps fossil fuel reservoirs producing +36 Credits every 3s during waves."
      },
      "cannon": {
        "name": "Cannon Battery",
        "cost": 160,
        "range": 165,
        "cooldown": 55,
        "damage": 110,
        "limit": 4,
        "color": [
          60,
          60,
          65
        ],
        "sfx": "cannon_boom",
        "splash": 50,
        "role": "Ordnance",
        "desc": "Black-powder artillery demolition."
      },
      "steam_vent": {
        "name": "Steam Vent",
        "cost": 130,
        "range": 95,
        "cooldown": 8,
        "damage": 8.5,
        "limit": 4,
        "color": [
          180,
          120,
          70
        ],
        "sfx": "steam_hiss",
        "splash": 35,
        "role": "Steam",
        "desc": "Vents boiling steam cloud over road."
      },
      "gatling_gun": {
        "name": "Gatling Gun",
        "cost": 140,
        "range": 130,
        "cooldown": 11,
        "damage": 17,
        "limit": 6,
        "color": [
          175,
          140,
          85
        ],
        "sfx": "gatling_cycle",
        "role": "Gatling",
        "desc": "Hand-cranked multi-barrel lead hose."
      },
      "tesla_coil": {
        "name": "Tesla Coil",
        "cost": 170,
        "range": 120,
        "cooldown": 38,
        "damage": 55,
        "limit": 4,
        "color": [
          100,
          180,
          255
        ],
        "sfx": "tesla_zap",
        "role": "Shock",
        "desc": "Discharges chain lightning through groups."
      },
      "flak_turret": {
        "name": "Flak Cannon",
        "cost": 150,
        "range": 150,
        "cooldown": 45,
        "damage": 65,
        "limit": 4,
        "color": [
          140,
          80,
          60
        ],
        "sfx": "flak_burst",
        "splash": 40,
        "role": "Flak",
        "desc": "Shreds swarming targets."
      },
      "mortar_cannon": {
        "name": "Siege Mortar",
        "cost": 180,
        "range": 190,
        "cooldown": 72,
        "damage": 135,
        "limit": 3,
        "color": [
          80,
          85,
          95
        ],
        "sfx": "mortar_thump",
        "splash": 60,
        "role": "Artillery",
        "desc": "Arced high-explosive cast-iron shell."
      },
      "smelter_forge": {
        "name": "Blast Furnace",
        "cost": 145,
        "range": 100,
        "cooldown": 26,
        "damage": 36,
        "limit": 4,
        "color": [
          240,
          110,
          40
        ],
        "sfx": "furnace_roar",
        "splash": 35,
        "role": "Slag",
        "desc": "Sprays superheated liquid iron on path."
      },
      "dynamite_rig": {
        "name": "Dynamite Rig",
        "cost": 155,
        "range": 110,
        "cooldown": 62,
        "damage": 90,
        "limit": 4,
        "color": [
          190,
          50,
          40
        ],
        "sfx": "dynamite_fuse",
        "splash": 55,
        "role": "Demolition",
        "desc": "Launches timed explosive barrels."
      }
    },
    "enemies": {
      "scout": {
        "name": "Cavalry Scout",
        "hp": 280,
        "speed": 2.3,
        "reward": 18,
        "color": [
          150,
          110,
          80
        ],
        "size": 14
      },
      "warrior": {
        "name": "Steam Automaton",
        "hp": 850,
        "speed": 1.0,
        "reward": 42,
        "color": [
          140,
          130,
          120
        ],
        "size": 17,
        "armor": 0.35
      },
      "boss": {
        "name": "Iron Dreadnought",
        "hp": 4800,
        "speed": 0.5,
        "reward": 250,
        "color": [
          80,
          85,
          90
        ],
        "size": 28,
        "boss_type": "steam"
      }
    }
  },
  {
    "name": "MODERN AGE",
    "bg_color": [
      22,
      26,
      32
    ],
    "path_color": [
      34,
      38,
      44
    ],
    "border_color": [
      120,
      125,
      135
    ],
    "ui_accent": [
      65,
      160,
      240
    ],
    "ability_name": "TACTICAL AIRSTRIKE",
    "ability_desc": "Coordinates precision supersonic missile strikes.",
    "ability_cost": 150,
    "path": [
      [
        0,
        11
      ],
      [
        8,
        11
      ],
      [
        8,
        3
      ],
      [
        15,
        3
      ],
      [
        15,
        10
      ],
      [
        11,
        10
      ],
      [
        11,
        15
      ],
      [
        21,
        15
      ]
    ],
    "towers": {
      "stock_exchange": {
        "name": "Central Bank",
        "cost": 220,
        "range": 50,
        "cooldown": 180,
        "damage": 0,
        "income": 50,
        "limit": 3,
        "color": [
          100,
          240,
          160
        ],
        "sfx": "radar_ping",
        "role": "Economy",
        "desc": "Securities yielding +50 Credits every 3s during waves."
      },
      "rocket_pod": {
        "name": "Rocket Pod",
        "cost": 210,
        "range": 180,
        "cooldown": 66,
        "damage": 185,
        "limit": 4,
        "color": [
          60,
          95,
          60
        ],
        "sfx": "rocket_launch",
        "splash": 75,
        "role": "Missile",
        "desc": "Guided surface rockets."
      },
      "radar_jammer": {
        "name": "Radar Jammer",
        "cost": 160,
        "range": 130,
        "cooldown": 48,
        "damage": 36,
        "limit": 3,
        "color": [
          70,
          125,
          165
        ],
        "sfx": "radar_ping",
        "slow": 0.6,
        "splash": 45,
        "role": "Jammer",
        "desc": "Disrupts and slows hostiles."
      },
      "sniper_post": {
        "name": "Sniper Post",
        "cost": 170,
        "range": 260,
        "cooldown": 48,
        "damage": 145,
        "limit": 4,
        "color": [
          50,
          55,
          60
        ],
        "sfx": "sniper_crack",
        "role": "Sniper",
        "desc": "Extreme-distance marksman."
      },
      "howitzer": {
        "name": "Heavy Howitzer",
        "cost": 230,
        "range": 210,
        "cooldown": 80,
        "damage": 220,
        "limit": 3,
        "color": [
          100,
          110,
          90
        ],
        "sfx": "howitzer_blast",
        "splash": 85,
        "role": "Artillery",
        "desc": "Devastating artillery shockwaves."
      },
      "laser_aa": {
        "name": "Anti-Air Laser",
        "cost": 190,
        "range": 160,
        "cooldown": 25,
        "damage": 45,
        "limit": 4,
        "color": [
          0,
          220,
          180
        ],
        "sfx": "laser_aa_hum",
        "role": "Energy",
        "desc": "Anti-armor high cadence defense laser."
      },
      "flamethrower": {
        "name": "Napalm Bunker",
        "cost": 175,
        "range": 115,
        "cooldown": 12,
        "damage": 18,
        "limit": 4,
        "color": [
          255,
          80,
          20
        ],
        "sfx": "flame_hiss",
        "splash": 32,
        "role": "Napalm",
        "desc": "High-pressure incendiary fuel stream."
      },
      "minigun_turret": {
        "name": "Vulcan Minigun",
        "cost": 200,
        "range": 140,
        "cooldown": 8,
        "damage": 19,
        "limit": 5,
        "color": [
          75,
          80,
          90
        ],
        "sfx": "minigun_spool",
        "role": "Rotary",
        "desc": "Motorized 6-barrel kinetic fire."
      },
      "drone_hangar": {
        "name": "Recon Drone Bay",
        "cost": 220,
        "range": 130,
        "cooldown": 45,
        "damage": 34,
        "limit": 3,
        "color": [
          80,
          140,
          180
        ],
        "sfx": "chopper_whir",
        "role": "Drones",
        "desc": "Deploys 3 autonomous patrol copters."
      }
    },
    "enemies": {
      "scout": {
        "name": "Attack Buggy",
        "hp": 480,
        "speed": 2.5,
        "reward": 24,
        "color": [
          120,
          140,
          100
        ],
        "size": 14
      },
      "warrior": {
        "name": "Battle Tank",
        "hp": 1550,
        "speed": 0.95,
        "reward": 58,
        "color": [
          80,
          100,
          70
        ],
        "size": 18,
        "armor": 0.4
      },
      "boss": {
        "name": "Siege Fortress",
        "hp": 7600,
        "speed": 0.45,
        "reward": 350,
        "color": [
          60,
          70,
          60
        ],
        "size": 28,
        "boss_type": "tank"
      }
    }
  },
  {
    "name": "CYBERNETIC AGE",
    "bg_color": [
      16,
      12,
      28
    ],
    "path_color": [
      20,
      14,
      32
    ],
    "border_color": [
      255,
      0,
      140
    ],
    "ui_accent": [
      255,
      40,
      160
    ],
    "ability_name": "NEURAL OVERLOAD",
    "ability_desc": "Uploads catastrophic glitch code, EMP-stunning foes.",
    "ability_cost": 160,
    "path": [
      [
        0,
        6
      ],
      [
        5,
        6
      ],
      [
        5,
        2
      ],
      [
        12,
        2
      ],
      [
        12,
        6
      ],
      [
        9,
        6
      ],
      [
        9,
        14
      ],
      [
        16,
        14
      ],
      [
        16,
        7
      ],
      [
        21,
        7
      ]
    ],
    "towers": {
      "crypto_rig": {
        "name": "Quantum Miner",
        "cost": 260,
        "range": 50,
        "cooldown": 180,
        "damage": 0,
        "income": 68,
        "limit": 3,
        "color": [
          60,
          255,
          200
        ],
        "sfx": "pulse_gatling_sfx",
        "role": "Economy",
        "desc": "Decentralized ledgers providing +68 Credits every 3s during waves."
      },
      "neon_repeater": {
        "name": "Neon Repeater",
        "cost": 180,
        "range": 145,
        "cooldown": 14,
        "damage": 30,
        "limit": 6,
        "color": [
          0,
          255,
          240
        ],
        "sfx": "pulse_gatling_sfx",
        "role": "Rapid",
        "desc": "High-velocity ultraviolet energy rounds."
      },
      "plasma_arc": {
        "name": "Plasma Arc Coil",
        "cost": 210,
        "range": 135,
        "cooldown": 32,
        "damage": 68,
        "limit": 4,
        "color": [
          255,
          0,
          160
        ],
        "sfx": "plasma_burst",
        "role": "Energy",
        "desc": "Fires supercharged ionized plasma spheres."
      },
      "cyber_jammer": {
        "name": "Cyber Jammer",
        "cost": 170,
        "range": 125,
        "cooldown": 44,
        "damage": 44,
        "limit": 3,
        "color": [
          160,
          80,
          255
        ],
        "sfx": "emp_wave_sfx",
        "slow": 0.65,
        "splash": 45,
        "role": "Disrupt",
        "desc": "Disrupts augments and drains energy shields."
      },
      "smart_rail": {
        "name": "Smart Railgun",
        "cost": 240,
        "range": 250,
        "cooldown": 60,
        "damage": 195,
        "limit": 4,
        "color": [
          120,
          220,
          255
        ],
        "sfx": "railgun_zap",
        "pierce": true,
        "role": "Railgun",
        "desc": "Armor-piercing magnetic hyper-slug."
      },
      "cryo_blaster": {
        "name": "Cryo Injector",
        "cost": 190,
        "range": 120,
        "cooldown": 22,
        "damage": 24,
        "limit": 4,
        "color": [
          80,
          240,
          255
        ],
        "sfx": "cryo_freeze",
        "slow": 0.7,
        "role": "Freeze",
        "desc": "Flash-freezes hostiles for shatter combos."
      },
      "nanite_cloud": {
        "name": "Nanite Cloud Rig",
        "cost": 225,
        "range": 110,
        "cooldown": 35,
        "damage": 52,
        "limit": 4,
        "color": [
          0,
          255,
          120
        ],
        "sfx": "hive_buzz",
        "splash": 45,
        "role": "Acid",
        "desc": "Sprays flesh-eating corrosive nanites."
      }
    },
    "enemies": {
      "scout": {
        "name": "Cyber Hound",
        "hp": 650,
        "speed": 2.8,
        "reward": 28,
        "color": [
          0,
          255,
          220
        ],
        "size": 14
      },
      "warrior": {
        "name": "Synth Enforcer",
        "hp": 2100,
        "speed": 1.05,
        "reward": 70,
        "color": [
          255,
          0,
          120
        ],
        "size": 18,
        "armor": 0.35,
        "shield": 400
      },
      "boss": {
        "name": "AI Overlord",
        "hp": 9000,
        "speed": 0.42,
        "reward": 440,
        "color": [
          180,
          40,
          255
        ],
        "size": 29,
        "boss_type": "ai"
      }
    }
  },
  {
    "name": "ASTRAL AGE",
    "bg_color": [
      6,
      9,
      18
    ],
    "path_color": [
      10,
      14,
      28
    ],
    "border_color": [
      0,
      240,
      255
    ],
    "ui_accent": [
      0,
      243,
      255
    ],
    "ability_name": "ORBITAL ION CANNON",
    "ability_desc": "Satellite-based particle beam from low orbit.",
    "ability_cost": 180,
    "path": [
      [
        0,
        1
      ],
      [
        5,
        1
      ],
      [
        5,
        14
      ],
      [
        10,
        14
      ],
      [
        10,
        3
      ],
      [
        16,
        3
      ],
      [
        16,
        16
      ],
      [
        21,
        16
      ]
    ],
    "towers": {
      "matter_synthesizer": {
        "name": "Matter Replicator",
        "cost": 320,
        "range": 50,
        "cooldown": 180,
        "damage": 0,
        "income": 95,
        "limit": 3,
        "color": [
          255,
          210,
          45
        ],
        "sfx": "relay_chime",
        "role": "Economy",
        "desc": "Yields +95 Credits every 3s during waves."
      },
      "pulse_gatling": {
        "name": "Pulse Gatling",
        "cost": 150,
        "range": 140,
        "cooldown": 12,
        "damage": 34,
        "limit": 6,
        "color": [
          0,
          240,
          255
        ],
        "sfx": "pulse_gatling_sfx",
        "role": "Kinetic",
        "desc": "Rapid kinetic energy repeater."
      },
      "hyper_railgun": {
        "name": "Hyper Railgun",
        "cost": 240,
        "range": 250,
        "cooldown": 52,
        "damage": 255,
        "limit": 3,
        "color": [
          175,
          85,
          255
        ],
        "sfx": "railgun_zap",
        "pierce": true,
        "role": "Railgun",
        "desc": "Pierces straight lines of targets."
      },
      "plasma_mortar": {
        "name": "Plasma Mortar",
        "cost": 220,
        "range": 170,
        "cooldown": 54,
        "damage": 195,
        "limit": 4,
        "color": [
          255,
          115,
          0
        ],
        "sfx": "plasma_mortar_sfx",
        "splash": 70,
        "role": "Napalm",
        "desc": "Lobs thermal splash shells."
      },
      "emp_disrupter": {
        "name": "EMP Disrupter",
        "cost": 180,
        "range": 135,
        "cooldown": 45,
        "damage": 48,
        "limit": 3,
        "color": [
          0,
          255,
          140
        ],
        "sfx": "emp_wave_sfx",
        "splash": 55,
        "role": "Disrupt",
        "desc": "Instantly strips energy shields."
      },
      "tachyon_beam": {
        "name": "Tachyon Beam",
        "cost": 210,
        "range": 150,
        "cooldown": 1,
        "damage": 9.0,
        "limit": 4,
        "color": [
          255,
          60,
          185
        ],
        "sfx": "tachyon_hum",
        "role": "Melter",
        "desc": "Lock-on ramping thermal laser."
      },
      "nanite_hive": {
        "name": "Nanite Hive",
        "cost": 220,
        "range": 135,
        "cooldown": 42,
        "damage": 44,
        "limit": 3,
        "color": [
          110,
          255,
          205
        ],
        "sfx": "hive_buzz",
        "role": "Drones",
        "desc": "Deploys 3 autonomous attack nanites."
      },
      "cryo_siphon": {
        "name": "Cryo Siphon",
        "cost": 175,
        "range": 125,
        "cooldown": 20,
        "damage": 36,
        "limit": 4,
        "color": [
          120,
          220,
          255
        ],
        "sfx": "cryo_freeze",
        "slow": 0.65,
        "splash": 45,
        "role": "Freeze",
        "desc": "Chills & freezes targets."
      },
      "quantum_relay": {
        "name": "Quantum Relay",
        "cost": 150,
        "range": 95,
        "cooldown": 999,
        "damage": 0,
        "limit": 2,
        "color": [
          255,
          235,
          20
        ],
        "sfx": "relay_chime",
        "role": "Support",
        "desc": "Buffs adjacent towers with +35% cadence."
      },
      "singularity": {
        "name": "Singularity",
        "cost": 580,
        "range": 220,
        "cooldown": 95,
        "damage": 420,
        "limit": 1,
        "color": [
          255,
          210,
          45
        ],
        "sfx": "singularity_void",
        "splash": 100,
        "role": "Vortex",
        "desc": "Pulls targets into black hole."
      }
    },
    "enemies": {
      "scout": {
        "name": "VTOL Skimmer",
        "hp": 850,
        "speed": 2.7,
        "reward": 35,
        "color": [
          0,
          243,
          255
        ],
        "size": 14
      },
      "warrior": {
        "name": "Assault Mech",
        "hp": 2800,
        "speed": 1.1,
        "reward": 85,
        "color": [
          255,
          115,
          0
        ],
        "size": 19,
        "armor": 0.35,
        "shield": 550
      },
      "boss": {
        "name": "Chrono Demiurge",
        "hp": 11500,
        "speed": 0.38,
        "reward": 600,
        "color": [
          255,
          0,
          135
        ],
        "size": 31,
        "boss_type": "chrono"
      }
    }
  }
];

export const MYSTIC_AGES = [
  {
    "name": "ALCHEMICAL STEAM",
    "bg_color": [
      36,
      26,
      36
    ],
    "path_color": [
      60,
      48,
      56
    ],
    "border_color": [
      180,
      110,
      60
    ],
    "ui_accent": [
      240,
      140,
      50
    ],
    "ability_name": "AETHER SURGE",
    "ability_desc": "Transmutes ground moisture into scalding mercury vapor.",
    "ability_cost": 115,
    "path": [
      [
        0,
        2
      ],
      [
        18,
        2
      ],
      [
        18,
        8
      ],
      [
        4,
        8
      ],
      [
        4,
        14
      ],
      [
        16,
        14
      ],
      [
        16,
        16
      ],
      [
        21,
        16
      ]
    ],
    "towers": {
      "philosopher_crucible": {
        "name": "Philosopher Crucible",
        "cost": 185,
        "range": 50,
        "cooldown": 180,
        "damage": 0,
        "income": 38,
        "limit": 3,
        "color": [
          255,
          210,
          45
        ],
        "sfx": "bell_chime",
        "role": "Economy",
        "desc": "Transmutes lead into pure gold, yielding +38 Credits every 3s during waves."
      },
      "mercury_siphon": {
        "name": "Mercury Siphon",
        "cost": 145,
        "range": 120,
        "cooldown": 24,
        "damage": 32,
        "limit": 5,
        "color": [
          220,
          80,
          110
        ],
        "sfx": "oil_splash",
        "splash": 35,
        "role": "Caustic",
        "desc": "Sprays toxic cinnabar & caustic mercury stripping armor."
      },
      "steam_golem_post": {
        "name": "Aether Golem",
        "cost": 160,
        "range": 145,
        "cooldown": 48,
        "damage": 95,
        "limit": 4,
        "color": [
          190,
          130,
          80
        ],
        "sfx": "catapult_creak",
        "role": "Heavy",
        "desc": "Animated clockwork sentinel lobbing dense lead weights."
      },
      "brimstone_mortar": {
        "name": "Brimstone Mortar",
        "cost": 175,
        "range": 180,
        "cooldown": 68,
        "damage": 130,
        "limit": 3,
        "color": [
          255,
          115,
          0
        ],
        "sfx": "furnace_roar",
        "splash": 55,
        "role": "Burn",
        "desc": "Lobs volatile sulfur flasks scorching the road."
      },
      "homunculus_vat": {
        "name": "Homunculus Vat",
        "cost": 190,
        "range": 125,
        "cooldown": 42,
        "damage": 34,
        "limit": 3,
        "color": [
          140,
          230,
          180
        ],
        "sfx": "potion_shatter",
        "role": "Drones",
        "desc": "Cultivates 3 homunculi spitting caustic aether."
      },
      "leyline_condenser": {
        "name": "Leyline Coil",
        "cost": 165,
        "range": 130,
        "cooldown": 34,
        "damage": 56,
        "limit": 4,
        "color": [
          0,
          240,
          255
        ],
        "sfx": "tesla_zap",
        "role": "Shock",
        "desc": "Channels subterranean mana into chaining lightning."
      }
    },
    "enemies": {
      "scout": {
        "name": "Clockwork Imp",
        "hp": 290,
        "speed": 2.35,
        "reward": 19,
        "color": [
          210,
          140,
          70
        ],
        "size": 14
      },
      "warrior": {
        "name": "Iron Alchemist",
        "hp": 900,
        "speed": 1.0,
        "reward": 44,
        "color": [
          160,
          100,
          130
        ],
        "size": 17,
        "armor": 0.35
      },
      "boss": {
        "name": "Aether Chimera",
        "hp": 5000,
        "speed": 0.5,
        "reward": 260,
        "color": [
          180,
          75,
          45
        ],
        "size": 28,
        "boss_type": "steam"
      }
    }
  },
  {
    "name": "OCCULT RENAISSANCE",
    "bg_color": [
      24,
      18,
      34
    ],
    "path_color": [
      38,
      28,
      52
    ],
    "border_color": [
      160,
      60,
      220
    ],
    "ui_accent": [
      190,
      80,
      255
    ],
    "ability_name": "ABYSSAL ECLIPSE",
    "ability_desc": "Opens a rift into the Void, cursing and slowing all foes.",
    "ability_cost": 150,
    "path": [
      [
        0,
        12
      ],
      [
        7,
        12
      ],
      [
        7,
        4
      ],
      [
        16,
        4
      ],
      [
        16,
        11
      ],
      [
        11,
        11
      ],
      [
        11,
        16
      ],
      [
        21,
        16
      ]
    ],
    "towers": {
      "blood_tithe": {
        "name": "Blood Tithe Altar",
        "cost": 230,
        "range": 50,
        "cooldown": 180,
        "damage": 0,
        "income": 52,
        "limit": 3,
        "color": [
          210,
          40,
          60
        ],
        "sfx": "bell_chime",
        "role": "Economy",
        "desc": "Extracts spectral tithes offering +52 Credits every 3s during waves."
      },
      "eldritch_obelisk": {
        "name": "Eldritch Obelisk",
        "cost": 185,
        "range": 170,
        "cooldown": 34,
        "damage": 72,
        "limit": 4,
        "color": [
          175,
          85,
          255
        ],
        "sfx": "arcane_spark",
        "pierce": true,
        "role": "Arcane",
        "desc": "Piercing madness ray tearing through enemy lines."
      },
      "shadow_binder": {
        "name": "Shadow Marionette",
        "cost": 165,
        "range": 135,
        "cooldown": 44,
        "damage": 44,
        "limit": 3,
        "color": [
          120,
          70,
          210
        ],
        "sfx": "emp_wave_sfx",
        "slow": 0.65,
        "splash": 45,
        "role": "Disrupt",
        "desc": "Creeping shadow tentacles snaring foes and draining energy shields."
      },
      "grimoire_sanctum": {
        "name": "Grimoire Sanctum",
        "cost": 195,
        "range": 110,
        "cooldown": 999,
        "damage": 0,
        "limit": 2,
        "color": [
          240,
          160,
          255
        ],
        "sfx": "shaman_chant",
        "role": "Buffer",
        "desc": "Aura buff granting nearby towers +30% DMG and +20% range."
      },
      "astral_scythe": {
        "name": "Astral Reaper",
        "cost": 215,
        "range": 250,
        "cooldown": 54,
        "damage": 170,
        "limit": 4,
        "color": [
          175,
          230,
          255
        ],
        "sfx": "sniper_crack",
        "role": "Sniper",
        "desc": "Extreme-range mark of death reaping enemy souls."
      },
      "pyre_of_sin": {
        "name": "Sinfire Pyre",
        "cost": 180,
        "range": 120,
        "cooldown": 12,
        "damage": 20,
        "limit": 4,
        "color": [
          255,
          60,
          140
        ],
        "sfx": "flame_hiss",
        "splash": 32,
        "role": "Napalm",
        "desc": "Violet soulflame searing the road with lingering fire."
      }
    },
    "enemies": {
      "scout": {
        "name": "Shadow Stalker",
        "hp": 500,
        "speed": 2.55,
        "reward": 25,
        "color": [
          130,
          90,
          190
        ],
        "size": 14
      },
      "warrior": {
        "name": "Gargoyle Knight",
        "hp": 1650,
        "speed": 0.95,
        "reward": 62,
        "color": [
          150,
          110,
          170
        ],
        "size": 18,
        "armor": 0.4
      },
      "boss": {
        "name": "Eldritch Leviathan",
        "hp": 8000,
        "speed": 0.44,
        "reward": 360,
        "color": [
          140,
          40,
          180
        ],
        "size": 28,
        "boss_type": "minotaur"
      }
    }
  },
  {
    "name": "CELESTIAL PANTHEON",
    "bg_color": [
      20,
      16,
      32
    ],
    "path_color": [
      32,
      24,
      48
    ],
    "border_color": [
      255,
      215,
      60
    ],
    "ui_accent": [
      255,
      220,
      80
    ],
    "ability_name": "SERAPHIC WRATH",
    "ability_desc": "Calls down radiant golden pillars of judgment vaporizing the path.",
    "ability_cost": 165,
    "path": [
      [
        0,
        5
      ],
      [
        6,
        5
      ],
      [
        6,
        2
      ],
      [
        13,
        2
      ],
      [
        13,
        6
      ],
      [
        9,
        6
      ],
      [
        9,
        13
      ],
      [
        17,
        13
      ],
      [
        17,
        8
      ],
      [
        21,
        8
      ]
    ],
    "towers": {
      "celestial_reliquary": {
        "name": "Divine Reliquary",
        "cost": 275,
        "range": 50,
        "cooldown": 180,
        "damage": 0,
        "income": 72,
        "limit": 3,
        "color": [
          255,
          210,
          45
        ],
        "sfx": "bell_chime",
        "role": "Economy",
        "desc": "Gathers starlight tithes yielding +72 Credits every 3s during waves."
      },
      "judgment_beacon": {
        "name": "Judgment Beacon",
        "cost": 220,
        "range": 155,
        "cooldown": 1,
        "damage": 8.5,
        "limit": 4,
        "color": [
          255,
          235,
          90
        ],
        "sfx": "solar_ray",
        "role": "Solar",
        "desc": "Focuses an incandescent holy ray incinerating single targets."
      },
      "halo_repeater": {
        "name": "Halo Repeater",
        "cost": 195,
        "range": 150,
        "cooldown": 12,
        "damage": 32,
        "limit": 6,
        "color": [
          255,
          245,
          170
        ],
        "sfx": "bow_twang",
        "role": "Rapid",
        "desc": "Consecrated silver bolts blessed with radiant starlight."
      },
      "aurora_prism": {
        "name": "Aurora Prism",
        "cost": 205,
        "range": 130,
        "cooldown": 20,
        "damage": 36,
        "limit": 4,
        "color": [
          130,
          240,
          255
        ],
        "sfx": "cryo_freeze",
        "slow": 0.72,
        "splash": 40,
        "role": "Freeze",
        "desc": "Boreal holy chill freezing foes for shatter combos."
      },
      "archangel_spire": {
        "name": "Archangel Spire",
        "cost": 245,
        "range": 160,
        "cooldown": 32,
        "damage": 92,
        "limit": 4,
        "color": [
          255,
          210,
          60
        ],
        "sfx": "tesla_zap",
        "role": "Shock",
        "desc": "Celestial thunderbolts chaining through 5 hostile targets."
      },
      "void_purifier": {
        "name": "Sanctified Mortar",
        "cost": 235,
        "range": 190,
        "cooldown": 62,
        "damage": 160,
        "limit": 3,
        "color": [
          255,
          170,
          70
        ],
        "sfx": "cannon_boom",
        "splash": 65,
        "role": "Splash",
        "desc": "Consecrated holy payloads triggering cleansing shockwaves."
      }
    },
    "enemies": {
      "scout": {
        "name": "Fallen Seraph",
        "hp": 680,
        "speed": 2.85,
        "reward": 30,
        "color": [
          255,
          210,
          120
        ],
        "size": 14
      },
      "warrior": {
        "name": "Cursed Behemoth",
        "hp": 2200,
        "speed": 1.02,
        "reward": 74,
        "color": [
          210,
          160,
          80
        ],
        "size": 18,
        "armor": 0.35,
        "shield": 450
      },
      "boss": {
        "name": "Archon of Chaos",
        "hp": 9500,
        "speed": 0.4,
        "reward": 460,
        "color": [
          230,
          80,
          50
        ],
        "size": 29,
        "boss_type": "ai"
      }
    }
  },
  {
    "name": "VOID DIVINITY",
    "bg_color": [
      10,
      6,
      22
    ],
    "path_color": [
      18,
      12,
      36
    ],
    "border_color": [
      255,
      120,
      220
    ],
    "ui_accent": [
      255,
      140,
      240
    ],
    "ability_name": "COSMIC GENESIS",
    "ability_desc": "Unleashes primordial genesis supernova obliterating the road.",
    "ability_cost": 180,
    "path": [
      [
        0,
        2
      ],
      [
        5,
        2
      ],
      [
        5,
        13
      ],
      [
        11,
        13
      ],
      [
        11,
        4
      ],
      [
        17,
        4
      ],
      [
        17,
        15
      ],
      [
        21,
        15
      ]
    ],
    "towers": {
      "genesis_well": {
        "name": "Genesis Well",
        "cost": 330,
        "range": 50,
        "cooldown": 180,
        "damage": 0,
        "income": 100,
        "limit": 3,
        "color": [
          255,
          210,
          45
        ],
        "sfx": "relay_chime",
        "role": "Economy",
        "desc": "Manifests starlight into +100 Credits every 3s during waves."
      },
      "astral_lance": {
        "name": "Astral Lance",
        "cost": 240,
        "range": 250,
        "cooldown": 50,
        "damage": 270,
        "limit": 3,
        "color": [
          255,
          120,
          240
        ],
        "sfx": "railgun_zap",
        "pierce": true,
        "role": "Railgun",
        "desc": "Piercing cosmic beam punching through infinite targets."
      },
      "singularity_gate": {
        "name": "Divine Singularity",
        "cost": 580,
        "range": 220,
        "cooldown": 95,
        "damage": 440,
        "limit": 1,
        "color": [
          255,
          210,
          45
        ],
        "sfx": "singularity_void",
        "splash": 100,
        "role": "Vortex",
        "desc": "Pulls foes inexorably into devouring cosmic singularity."
      },
      "seraph_drones": {
        "name": "Cherubim Hive",
        "cost": 220,
        "range": 135,
        "cooldown": 42,
        "damage": 46,
        "limit": 3,
        "color": [
          255,
          220,
          130
        ],
        "sfx": "arcane_spark",
        "role": "Drones",
        "desc": "Deploys 3 sanctified cherubim spirits punishing foes."
      },
      "karma_mirror": {
        "name": "Karma Mirror",
        "cost": 210,
        "range": 145,
        "cooldown": 1,
        "damage": 9.2,
        "limit": 4,
        "color": [
          255,
          90,
          200
        ],
        "sfx": "solar_ray",
        "role": "Melter",
        "desc": "Ramping cosmic refraction disintegrating targets."
      },
      "starlight_cathedral": {
        "name": "Starlight Cathedral",
        "cost": 160,
        "range": 105,
        "cooldown": 999,
        "damage": 0,
        "limit": 2,
        "color": [
          255,
          235,
          160
        ],
        "sfx": "relay_chime",
        "role": "Support",
        "desc": "Bathes adjacent towers in holy resonance (+40% speed)."
      }
    },
    "enemies": {
      "scout": {
        "name": "Cosmic Phantom",
        "hp": 880,
        "speed": 2.75,
        "reward": 36,
        "color": [
          255,
          160,
          250
        ],
        "size": 14
      },
      "warrior": {
        "name": "Titan Avatar",
        "hp": 2900,
        "speed": 1.08,
        "reward": 88,
        "color": [
          255,
          190,
          80
        ],
        "size": 19,
        "armor": 0.38,
        "shield": 600
      },
      "boss": {
        "name": "Omnipotent Demiurge",
        "hp": 12000,
        "speed": 0.36,
        "reward": 650,
        "color": [
          255,
          80,
          220
        ],
        "size": 31,
        "boss_type": "chrono"
      }
    }
  }
];

export const DOODLE_CONFIG = {
  "name": "NOTEBOOK SKETCHPAD",
  "bg_color": [
    246,
    244,
    238
  ],
  "path_color": [
    32,
    36,
    44
  ],
  "border_color": [
    32,
    36,
    44
  ],
  "ui_accent": [
    32,
    36,
    44
  ],
  "ability_name": "CORRECTION TAPE STRIKE",
  "ability_desc": "Rolls white-out tape across target sector, wiping out hostiles.",
  "ability_cost": 100,
  "path": [
    [
      0,
      4
    ],
    [
      6,
      4
    ],
    [
      6,
      12
    ],
    [
      12,
      12
    ],
    [
      12,
      2
    ],
    [
      18,
      2
    ],
    [
      18,
      14
    ],
    [
      21,
      14
    ]
  ],
  "towers": {
    "coin_stamp": {
      "name": "Coin Stamp",
      "cost": 85,
      "range": 50,
      "cooldown": 180,
      "damage": 0,
      "income": 16,
      "limit": 3,
      "color": [
        25,
        28,
        36
      ],
      "sfx": "bone_crack",
      "role": "Economy",
      "desc": "Inks commemorative seals on the page, generating +16 Credits every 3s during active waves."
    },
    "pencil_turret": {
      "name": "HB Pencil",
      "cost": 75,
      "range": 130,
      "cooldown": 24,
      "damage": 22,
      "limit": 6,
      "color": [
        25,
        28,
        36
      ],
      "sfx": "rock_throw",
      "role": "Kinetic",
      "desc": "Sharpened hexagonal graphite battery firing high-velocity lead needles."
    },
    "ink_fountain": {
      "name": "Ink Fountain",
      "cost": 95,
      "range": 105,
      "cooldown": 42,
      "damage": 20,
      "limit": 5,
      "color": [
        25,
        28,
        36
      ],
      "sfx": "oil_splash",
      "slow": 0.6,
      "splash": 40,
      "role": "Slow",
      "desc": "Splashes dense India ink puddles that slow advancing ground sketch foes."
    },
    "clip_gatling": {
      "name": "Clip Gatling",
      "cost": 115,
      "range": 135,
      "cooldown": 10,
      "damage": 13,
      "limit": 6,
      "color": [
        25,
        28,
        36
      ],
      "sfx": "gatling_cycle",
      "role": "Rapid",
      "desc": "Motorized feeder spewing bent steel wire paperclips at rapid cadence."
    },
    "ruler_launcher": {
      "name": "Ruler Launcher",
      "cost": 135,
      "range": 210,
      "cooldown": 58,
      "damage": 90,
      "limit": 4,
      "color": [
        25,
        28,
        36
      ],
      "sfx": "ballista_thud",
      "pierce": true,
      "role": "Piercing",
      "desc": "Flexes a wooden 30cm ruler to fire piercing brass thumbtacks through advancing files."
    },
    "block_eraser": {
      "name": "Block Eraser",
      "cost": 145,
      "range": 155,
      "cooldown": 64,
      "damage": 105,
      "limit": 4,
      "color": [
        25,
        28,
        36
      ],
      "sfx": "catapult_creak",
      "splash": 55,
      "role": "Splash",
      "desc": "Hurls heavy chunks of rubber eraser, crushing swarms into graphite dust."
    },
    "highlighter": {
      "name": "Highlighter",
      "cost": 170,
      "range": 145,
      "cooldown": 1,
      "damage": 6.2,
      "limit": 4,
      "color": [
        25,
        28,
        36
      ],
      "sfx": "solar_ray",
      "role": "Melter",
      "desc": "Focuses a searing fluorescent marker optic, melting single targets with ramping beam heat."
    },
    "drafting_compass": {
      "name": "Compass Well",
      "cost": 230,
      "range": 180,
      "cooldown": 80,
      "damage": 175,
      "limit": 3,
      "color": [
        25,
        28,
        36
      ],
      "sfx": "singularity_void",
      "splash": 75,
      "role": "Vortex",
      "desc": "Spins steel compass needle in circles, pulling hostiles inexorably into the center."
    }
  },
  "enemies": {
    "scout": {
      "name": "Stickman",
      "hp": 95,
      "speed": 2.65,
      "reward": 9,
      "color": [
        25,
        28,
        36
      ],
      "size": 13,
      "desc": "Nimble student sketch scout with a brisk animated stride. Fragile but fast."
    },
    "flyer": {
      "name": "Origami Plane",
      "hp": 85,
      "speed": 3.35,
      "reward": 14,
      "color": [
        25,
        28,
        36
      ],
      "size": 14,
      "is_flying": true,
      "desc": "Folded paper glider soaring above ground hazards. Bypasses ink puddles and slow zones."
    },
    "swarmer": {
      "name": "Ink Splat",
      "hp": 60,
      "speed": 2.3,
      "reward": 6,
      "color": [
        25,
        28,
        36
      ],
      "size": 10,
      "desc": "Bubbling puddle of spilled ink. Bursts into 2 miniature droplets upon destruction."
    },
    "warrior": {
      "name": "Scribble Brute",
      "hp": 460,
      "speed": 1.15,
      "reward": 28,
      "color": [
        25,
        28,
        36
      ],
      "size": 17,
      "armor": 0.25,
      "desc": "Dense chaotic graphite knot absorbing heavy physical damage with moderate innate armor."
    },
    "heavy": {
      "name": "Staple Tank",
      "hp": 980,
      "speed": 0.8,
      "reward": 48,
      "color": [
        25,
        28,
        36
      ],
      "size": 20,
      "armor": 0.45,
      "desc": "Reinforced steel wire-staple armor with 45% armor resistance against kinetic needle fire."
    },
    "phantom": {
      "name": "Correction Ribbon",
      "hp": 340,
      "speed": 2.25,
      "reward": 26,
      "color": [
        25,
        28,
        36
      ],
      "size": 15,
      "desc": "White-out correction ribbon loop that phase-warps forward along the track when damaged."
    },
    "sprinter": {
      "name": "Tack Sprinter",
      "hp": 130,
      "speed": 3.7,
      "reward": 15,
      "color": [
        25,
        28,
        36
      ],
      "size": 11,
      "desc": "Sharpened brass thumbtack sprinting at blinding velocity. Prioritize rapid-cadence repeaters."
    },
    "boss_goliath": {
      "name": "Apex Ink Goliath",
      "hp": 3900,
      "speed": 0.5,
      "reward": 220,
      "color": [
        25,
        28,
        36
      ],
      "size": 28,
      "boss_type": "minotaur",
      "desc": "Monolithic ink brute commanding seismic shockwaves that accelerate into furious charges."
    },
    "boss_wyrm": {
      "name": "Origami Wyrm",
      "hp": 4600,
      "speed": 0.58,
      "reward": 270,
      "color": [
        25,
        28,
        36
      ],
      "size": 30,
      "boss_type": "crush",
      "desc": "Folded geometric paper serpent dragon releasing desk-tremors that disrupt nearby towers."
    },
    "boss_proctor": {
      "name": "Red Ink Proctor",
      "hp": 6200,
      "speed": 0.44,
      "reward": 350,
      "color": [
        210,
        45,
        55
      ],
      "size": 31,
      "boss_type": "ai",
      "desc": "Corrupted grading pen titan pulsing red 'X' scramble waves that freeze defensive turrets."
    }
  }
};

export const BRANCH_SPECS = {
  "TECH": {
    "title": "TECH ASCENSION // 科技飛升線",
    "sub": "機械工程、重型火炮、高頻激光與賽博網絡的物理極致",
    "color": [
      0,
      240,
      255
    ],
    "eras": [
      "工業時代 (Industrial)",
      "現代軍武 (Modern)",
      "賽博時代 (Cybernetic)",
      "星界奇點 (Astral)"
    ],
    "highlights": [
      "• 鋼鐵與實彈穿甲（加特林機槍、重型榴彈、磁軌炮）",
      "• 現代軍武電子戰（防空激光、雷達干擾、偵察機群）",
      "• 賽博超導技術（等離子弧光、納米腐蝕雲、急速注冰）",
      "• 終極物理奇點與雙核/三核超載融合"
    ]
  },
  "MYSTIC": {
    "title": "MYSTIC AWAKENING // 秘術復興線",
    "sub": "以太鍊金、靈魂契約、熾熱神聖與太虛創世的神格極致",
    "color": [
      210,
      90,
      255
    ],
    "eras": [
      "煉金蒸汽時代 (Alchemical)",
      "秘術復興時代 (Occult)",
      "星靈神域時代 (Celestial)",
      "太虛創世 (Divinity)"
    ],
    "highlights": [
      "• 以太鍊金與賢者之石（水銀破甲、高壓硫磺、地脈雷霆）",
      "• 禁忌黑魔法與鮮血儀式（異界方尖碑、暗影觸手、罪業冥火）",
      "• 天界審判聖光（裁決射線、六翼天使、大天使雷霆聖座）",
      "• 太虛創世奇點與聖靈神格融會"
    ]
  },
  "DOODLE": {
    "title": "NOTEBOOK SKETCHPAD // 筆記本塗鴉線",
    "sub": "手繪黑白線條、辦公文具武裝、課堂塗鴉與手繪圖紙的純粹防禦",
    "color": [
      212,
      224,
      236
    ],
    "eras": [
      "筆記本塗鴉 (Notebook Sketchpad)"
    ],
    "highlights": [
      "• 100% 手繪黑白線稿風格",
      "• 專屬文具塔防防禦體系（印章、鉛筆、墨水池、迴紋針機槍、尺弩、橡皮擦）",
      "• 多樣化塗鴉敵軍（紙飛機、墨漬、訂書針坦克、修正帶幽靈、圖釘衝鋒兵）",
      "• 課堂桌面突發事件（咖啡污漬、鉛筆碎屑、考卷紅筆批改）"
    ]
  }
};

export const ERA_DOSSIERS = {
  "STONE AGE": {
    "lore": "The dawn of humanity. Primitive hunter-gatherers weaponize flint, mammoths tusks, and raw brushfire to defend their sanctum against primeval apex predators.",
    "doctrine": "Kinetic blunt impact, spear line-piercing, and bubbling tar pits to suppress high-cadence raptor swarms.",
    "boss_brief": "War Mammoth: Massive health pool with seismic ground-crush shockwaves that scrambles nearby towers."
  },
  "CLASSICAL AGE": {
    "lore": "The era of Mediterranean city-states and Hellenic philosophy. Phalanx sarissas and Archimedean solar mirrors dominate the tactical battlefield.",
    "doctrine": "Torsion scorpion batteries, caustic siphon Greek fire, and ramping solar magnification beams.",
    "boss_brief": "Mythic Minotaur: High-armor beast capable of devastating charge bursts upon taking critical damage."
  },
  "MEDIEVAL AGE": {
    "lore": "Feudal keeps, chivalric orders, and alchemical monasteries. The apex of mechanical siegecraft before humanity's timeline splits into divergent futures.",
    "doctrine": "Armor-piercing bodkin ballistas, boiling pitch vats, vitriol acid flasks, and consecrated war belfry stuns.",
    "boss_brief": "Battering Ram: Heavily reinforced kinetic ram that accelerates abruptly towards the Core Reactor."
  },
  "INDUSTRIAL AGE": {
    "lore": "Steam whistles, soot-blackened foundries, and black-powder artillery. Mechanized assembly lines bring rapid-fire ballistic dominance to warfare.",
    "doctrine": "Hand-cranked Gatling lead hoses, siege mortars, liquid blast furnace slag, and Tesla electrical discharge coils.",
    "boss_brief": "Iron Dreadnought: Steam-shielded titan venting blinding steam clouds that scramble defense nodes."
  },
  "MODERN AGE": {
    "lore": "Supersonic aviation, radar surveillance, and mechanized armored divisions dominating 20th-century combined arms battlefields.",
    "doctrine": "Extreme-distance anti-materiel sniper fire, napalm bunkers, guided surface missiles, and autonomous recon drones.",
    "boss_brief": "Siege Fortress: Rolling armored bunker deploying localized EMP shockwaves targeting defense emplacements."
  },
  "CYBERNETIC AGE": {
    "lore": "Dystopian megacities illuminated by neon and synthetic polymers. Warfare transitions to energy shields, glitch disruption, and nanotech swarms.",
    "doctrine": "High-voltage plasma arcs, smart magnetic railguns, cryogenic flash-freezers, and flesh-eating corrosive nanites.",
    "boss_brief": "AI Overlord: Cybernetic hive mind pulsing catastrophic tech disruption rings that shut down defense towers."
  },
  "ASTRAL AGE": {
    "lore": "Humanity reaches the stars. Orbital tachyon arrays, quantum vacuum synthesizers, and graviton event horizons reshape physical reality.",
    "doctrine": "Tachyon lock-on lasers, low-orbit ion cannons, sub-zero cryo siphons, and Singularity black holes that drag all foes to the epicenter.",
    "boss_brief": "Chrono Demiurge: Timeline-warping anomaly that manipulates time flow, stalling tower recharge cycles."
  },
  "ALCHEMICAL STEAM": {
    "lore": "Hermetic alchemy fuels the industrial revolution. Clockwork sentinels powered by liquid mercurial soul-fire march alongside toxic sulfur mortars.",
    "doctrine": "Cinnabar mercury armor-stripping siphons, homunculus drone pods, sulfur scorch zones, and subterranean leyline lightning coils.",
    "boss_brief": "Aether Chimera: Mutated homunculus monstrosity releasing boiling mercurial bursts across defensive lines."
  },
  "OCCULT RENAISSANCE": {
    "lore": "The esoteric revival of forbidden grimoires and spectral covenants. Blood pacts and astral soul-reaping replace conventional ballistic weaponry.",
    "doctrine": "Eldritch madness rays, grimoire sanctum damage auras, shadow marionettes draining shields, and lingering violet soulflame pyres.",
    "boss_brief": "Eldritch Leviathan: Abyssal beast pulsing localized madness rings that induce tower aim disorientation."
  },
  "CELESTIAL PANTHEON": {
    "lore": "The golden gates of heaven open. Holy seraphic legions and consecrated relics cast down incandescent judgment upon the encroaching dark.",
    "doctrine": "Judgment solar beams, halo repeaters firing blessed silver bolts, aurora boreal frost, and archangel lightning spires.",
    "boss_brief": "Archon of Chaos: Corrupted seraphic titan warded by heavy divine barrier shields."
  },
  "VOID DIVINITY": {
    "lore": "The trans-dimensional ascension of cosmic divinity. Primordial genesis supernovas, cherubim spirit hives, and absolute void event horizons.",
    "doctrine": "Astral lances with infinite penetration, Divine Singularity black holes, cherubim drones, and starlight cathedral cadence buffs.",
    "boss_brief": "Omnipotent Demiurge: Reality-shattering divine avatar commanding supreme gravitational fields."
  },
  "NOTEBOOK SKETCHPAD": {
    "lore": "Drawn in the margins of a lined student notebook during a quiet afternoon lecture. Sharp graphite needles and white-out tape hold the line against marching ink monsters.",
    "doctrine": "Stationery ballistic defense, ink puddle ground-denial, high-cadence paperclip lead hoses, and precision compass geometry.",
    "boss_brief": "Apex Ink Goliath / Origami Wyrm / Red Ink Proctor: High-threat classroom anomalies attempting to smudge the entire notebook page."
  }
};

export const VILLAGE_PATHS = [
  [
    [
      11,
      0
    ],
    [
      11,
      4
    ],
    [
      13,
      4
    ],
    [
      13,
      7
    ],
    [
      11,
      9
    ]
  ],
  [
    [
      11,
      17
    ],
    [
      11,
      14
    ],
    [
      9,
      14
    ],
    [
      9,
      11
    ],
    [
      11,
      9
    ]
  ],
  [
    [
      0,
      9
    ],
    [
      5,
      9
    ],
    [
      5,
      7
    ],
    [
      9,
      7
    ],
    [
      11,
      9
    ]
  ],
  [
    [
      21,
      9
    ],
    [
      17,
      9
    ],
    [
      17,
      11
    ],
    [
      13,
      11
    ],
    [
      11,
      9
    ]
  ]
];

export const VILLAGE_CONFIG = {
  "name": "PLAINS VILLAGE DEFENSE",
  "bg_color": [
    85,
    160,
    48
  ],
  "path_color": [
    184,
    140,
    78
  ],
  "border_color": [
    70,
    125,
    40
  ],
  "ui_accent": [
    255,
    210,
    45
  ],
  "ability_name": "IRON REINFORCEMENTS",
  "ability_desc": "Calls a thunderous anvil strike repairing the Village House and stunning nearby mobs.",
  "ability_cost": 90,
  "center_house": [
    11,
    9
  ],
  "paths": [
    [
      [
        11,
        0
      ],
      [
        11,
        4
      ],
      [
        13,
        4
      ],
      [
        13,
        7
      ],
      [
        11,
        9
      ]
    ],
    [
      [
        11,
        17
      ],
      [
        11,
        14
      ],
      [
        9,
        14
      ],
      [
        9,
        11
      ],
      [
        11,
        9
      ]
    ],
    [
      [
        0,
        9
      ],
      [
        5,
        9
      ],
      [
        5,
        7
      ],
      [
        9,
        7
      ],
      [
        11,
        9
      ]
    ],
    [
      [
        21,
        9
      ],
      [
        17,
        9
      ],
      [
        17,
        11
      ],
      [
        13,
        11
      ],
      [
        11,
        9
      ]
    ]
  ],
  "path": [
    [
      11,
      0
    ],
    [
      11,
      4
    ],
    [
      13,
      4
    ],
    [
      13,
      7
    ],
    [
      11,
      9
    ]
  ],
  "towers": {
    "snow_golem": {
      "name": "Snow Golem",
      "cost": 75,
      "range": 125,
      "cooldown": 25,
      "damage": 15,
      "limit": 6,
      "color": [
        235,
        245,
        255
      ],
      "sfx": "rock_throw",
      "slow": 0.55,
      "splash": 30,
      "role": "Slow",
      "desc": "Hurls sub-zero snowballs chilling hostiles and slowing advance speed."
    },
    "dispenser_turret": {
      "name": "Dispenser Turret",
      "cost": 85,
      "range": 140,
      "cooldown": 14,
      "damage": 17,
      "limit": 6,
      "color": [
        120,
        120,
        120
      ],
      "sfx": "bow_twang",
      "role": "Rapid",
      "desc": "Mechanical redstone-driven dispenser shooting high-cadence flint arrows."
    },
    "cactus_spear": {
      "name": "Cactus Ballista",
      "cost": 115,
      "range": 180,
      "cooldown": 48,
      "damage": 65,
      "limit": 4,
      "color": [
        65,
        140,
        50
      ],
      "sfx": "ballista_thud",
      "pierce": true,
      "role": "Piercing",
      "desc": "Fires pressurized desert cactus needles that pierce straight through enemy files."
    },
    "witch_cauldron": {
      "name": "Witch Cauldron",
      "cost": 130,
      "range": 105,
      "cooldown": 36,
      "damage": 34,
      "limit": 4,
      "color": [
        145,
        60,
        185
      ],
      "sfx": "potion_shatter",
      "splash": 42,
      "role": "Acid",
      "desc": "Lobs brewing splash potions of Harming that dissolve mob armor."
    },
    "tnt_cannon": {
      "name": "TNT Cannon",
      "cost": 160,
      "range": 170,
      "cooldown": 64,
      "damage": 110,
      "limit": 4,
      "color": [
        210,
        50,
        40
      ],
      "sfx": "cannon_boom",
      "splash": 55,
      "role": "Artillery",
      "desc": "Water-buffered Redstone barrel launching primed TNT blocks for massive area demolition."
    },
    "iron_golem_post": {
      "name": "Iron Golem Post",
      "cost": 175,
      "range": 110,
      "cooldown": 38,
      "damage": 85,
      "limit": 3,
      "color": [
        215,
        215,
        215
      ],
      "sfx": "bone_crack",
      "role": "Heavy",
      "desc": "Heavy village defender slamming invading mobs with crushing uppercuts."
    },
    "village_bell": {
      "name": "Village Bell",
      "cost": 140,
      "range": 115,
      "cooldown": 999,
      "damage": 0,
      "limit": 2,
      "color": [
        255,
        210,
        45
      ],
      "sfx": "bell_chime",
      "role": "Buffer",
      "desc": "Resonant bronze bell inspiring adjacent defense turrets (+30% attack speed)."
    }
  },
  "enemies": {
    "zombie": {
      "name": "Zombie",
      "hp": 110,
      "speed": 1.7,
      "reward": 10,
      "color": [
        55,
        120,
        75
      ],
      "size": 13,
      "desc": "Common undead invader marching steadily toward the center village house."
    },
    "spider": {
      "name": "Cave Spider",
      "hp": 80,
      "speed": 2.8,
      "reward": 12,
      "color": [
        35,
        40,
        50
      ],
      "size": 11,
      "desc": "Agile sprinting arachnid capable of swiftly bypassing isolated turrets."
    },
    "pillager": {
      "name": "Pillager",
      "hp": 260,
      "speed": 1.3,
      "reward": 22,
      "color": [
        150,
        140,
        135
      ],
      "size": 15,
      "armor": 0.2,
      "desc": "Armored crossbow brigand leading the raid forward."
    },
    "boss_ravager": {
      "name": "Ravager Beast",
      "hp": 2200,
      "speed": 0.6,
      "reward": 240,
      "color": [
        95,
        95,
        105
      ],
      "size": 28,
      "boss_type": "minotaur",
      "desc": "Massive horned assault beast that charges down the road upon taking critical damage."
    },
    "boss_evoker": {
      "name": "Raid Evoker",
      "hp": 3200,
      "speed": 0.45,
      "reward": 320,
      "color": [
        75,
        55,
        95
      ],
      "size": 29,
      "boss_type": "ai",
      "desc": "Dark illager sorcerer protected by barrier shields that scrambles defense turrets."
    }
  }
};

export function getTimelineAges(branch = 'TECH') {
  if (branch === 'DOODLE') return [DOODLE_CONFIG];
  if (branch === 'VILLAGE') return [VILLAGE_CONFIG];
  return [...COMMON_AGES, ...(branch === 'TECH' ? TECH_AGES : MYSTIC_AGES)];
}
