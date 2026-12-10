
const COMMANDS_DIR = '../commands';

export const ROLE_USER = '82ème Régiment de Grenadiers à Pied';

export const enum typeAction {
    ACTION_KILL = 'ACTION_KILL',
    ACTION_STEEL = 'ACTION_STEEL',
    ACTION_BUILD = 'ACTION_BUILD',
}

interface Element {
    name: string;
    label: string;
    description?: string;
}

// Stats issues du wiki Foxhole (https://foxhole.wiki.gg/fr/)
interface Armement {
    arme: string;
    munitions: string[];
    // "Basse vélocité" (tir en cloche/arc), "Normale" ou "Haute vélocité" (HV)
    velocite: string;
}

interface VehicleElement extends Element {
    pv?: number | null;
    // Type de blindage du véhicule, clé de RESISTANCE_TABLE (ex: "Blindage T2")
    resistance?: string | null;
    blindage?: number | null;
    armement?: Armement[] | null;
}

// Pourcentage de dégâts en moins (résistance) par type de dégât, selon le type de blindage du véhicule
// Source : wiki Foxhole (https://foxhole.wiki.gg/fr/) - clé = valeur du champ "resistance" de VehicleElement
export const RESISTANCE_TABLE: Record<string, Record<string, number>> = {
  "Véhicule léger": {
    "Explosif anti-char": 25,
    "Cinétique anti-char": 50,
    "Perforant": 0,
    "Bombe à haut-explosif": 70,
    "Démolition": 0,
    "Explosif": 30,
    "Extincteur": 100,
    "Feu": 0,
    "Fusée éclairante": 100,
    "Cinétique lourd": 40,
    "Haut-explosif": 70,
    "Incendiaire": 0,
    "Haut-explosif incendiaire": 70,
    "Cinétique léger": 40,
    "Mêlée": 100,
    "Gaz toxique": 100,
    "Éclats": 85,
    "Fumée": 100,
  },
  "Blindage T1": {
    "Explosif anti-char": 0,
    "Cinétique anti-char": 35,
    "Perforant": 0,
    "Bombe à haut-explosif": 70,
    "Démolition": 70,
    "Explosif": 15,
    "Extincteur": 100,
    "Feu": 80,
    "Fusée éclairante": 100,
    "Cinétique lourd": 85,
    "Haut-explosif": 70,
    "Incendiaire": 100,
    "Haut-explosif incendiaire": 70,
    "Cinétique léger": 99,
    "Mêlée": 100,
    "Gaz toxique": 100,
    "Éclats": 85,
    "Fumée": 100,
  },
  "Blindage T2": {
    "Explosif anti-char": 0,
    "Cinétique anti-char": 85,
    "Perforant": 0,
    "Bombe à haut-explosif": 70,
    "Démolition": 70,
    "Explosif": 15,
    "Extincteur": 100,
    "Feu": 99,
    "Fusée éclairante": 100,
    "Cinétique lourd": 99,
    "Haut-explosif": 70,
    "Incendiaire": 100,
    "Haut-explosif incendiaire": 70,
    "Cinétique léger": 99,
    "Mêlée": 100,
    "Gaz toxique": 100,
    "Éclats": 99,
    "Fumée": 100,
  },
  "Coque T1": {
    "Explosif anti-char": 50,
    "Cinétique anti-char": 85,
    "Perforant": 0,
    "Bombe à haut-explosif": 25,
    "Démolition": 70,
    "Explosif": 50,
    "Extincteur": 100,
    "Feu": 99,
    "Fusée éclairante": 100,
    "Cinétique lourd": 99,
    "Haut-explosif": 25,
    "Incendiaire": 0,
    "Haut-explosif incendiaire": 0,
    "Cinétique léger": 99,
    "Mêlée": 100,
    "Gaz toxique": 100,
    "Éclats": 99,
    "Fumée": 100,
  },
  "Coque T2": {
    "Explosif anti-char": 50,
    "Cinétique anti-char": 85,
    "Perforant": 50,
    "Bombe à haut-explosif": 25,
    "Démolition": 70,
    "Explosif": 50,
    "Extincteur": 100,
    "Feu": 99,
    "Fusée éclairante": 100,
    "Cinétique lourd": 99,
    "Haut-explosif": 25,
    "Incendiaire": 0,
    "Haut-explosif incendiaire": 0,
    "Cinétique léger": 99,
    "Mêlée": 100,
    "Gaz toxique": 100,
    "Éclats": 99,
    "Fumée": 100,
  },
  "Coque lourde T1": {
    "Explosif anti-char": 50,
    "Cinétique anti-char": 99,
    "Perforant": 75,
    "Bombe à haut-explosif": 65,
    "Démolition": 70,
    "Explosif": 75,
    "Extincteur": 100,
    "Feu": 99,
    "Fusée éclairante": 100,
    "Cinétique lourd": 99,
    "Haut-explosif": 25,
    "Incendiaire": 100,
    "Haut-explosif incendiaire": 70,
    "Cinétique léger": 99,
    "Mêlée": 100,
    "Gaz toxique": 100,
    "Éclats": 99,
    "Fumée": 100,
  },
  "Blindage aéronef": {
    "Explosif anti-char": 25,
    "Cinétique anti-char": 70,
    "Perforant": 60,
    "Bombe à haut-explosif": 70,
    "Démolition": 0,
    "Explosif": 30,
    "Extincteur": 100,
    "Feu": 0,
    "Fusée éclairante": 100,
    "Cinétique lourd": 80,
    "Haut-explosif": 70,
    "Incendiaire": 0,
    "Haut-explosif incendiaire": 70,
    "Cinétique léger": 80,
    "Mêlée": 100,
    "Gaz toxique": 100,
    "Éclats": 66,
    "Fumée": 100,
  },
};

// Renvoie le pourcentage de dégâts en moins pour un type de blindage et un type de dégât donnés
export const getDamageResistance = (armorType: string, damageType: string): number => {
  return RESISTANCE_TABLE[armorType]?.[damageType] ?? 0;
};

export interface Action extends Element {
    typeAction?: typeAction;
    subActions?: Action[];
};

const WARDEN_VEHICLE: VehicleElement[] = [
  { name: "dunne_responder_3e", label: "Dunne Responder 3e", pv: 750, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "obrien_v101_freeman", label: "O'Brien V.101 Freeman", pv: 1500, resistance: "Blindage T1", blindage: 2100, armement: [{ arme: "40mm Cannon", munitions: ["40mm"], velocite: "Normale" }] },
  { name: "obrien_v110", label: "O'Brien V.110", pv: 1150, resistance: "Blindage T1", blindage: 2700, armement: [{ arme: "7.92mm Twin-Barrel Machine Gun", munitions: ["7.92mm"], velocite: "Normale" }] },
  { name: "obrien_v113_gravekeeper", label: "O'Brien V.113 Gravekeeper", pv: 1250, resistance: "Blindage T1", blindage: 2450, armement: [{ arme: "Bonesaw MK.3 launcher", munitions: ["ARC⧸RPG"], velocite: "Normale" }] },
  { name: "obrien_v121_highlander", label: "O'Brien V.121 Highlander", pv: 1250, resistance: "Blindage T1", blindage: 2700, armement: [{ arme: "7.92mm Twin-Barrel Machine Gun", munitions: ["7.92mm"], velocite: "Normale" }] },
  { name: "obrien_v130_wild_jack", label: "O'Brien V.130 Wild Jack", pv: 1250, resistance: "Blindage T1", blindage: 2700, armement: [{ arme: "Flamethrower", munitions: ["Flame Ammo"], velocite: "Normale" }] },
  { name: "obrien_v190_knave", label: "O'Brien V.190 Knave", pv: 1500, resistance: "Blindage T1", blindage: 2100, armement: [{ arme: "Twin Grenade Launcher", munitions: ["Tremola Grenade GPb-1", "PT-815 Smoke Grenade", "Green Ash Grenade", "A3 Harpa Fragmentation Grenade", "B2 Varsi Anti-Tank Grenade"], velocite: "Normale" }] },
  { name: "obrien_v200_squire", label: "O'Brien V.200 Squire", pv: 1500, resistance: "Blindage T1", blindage: 2100, armement: [{ arme: "3C-High Explosive Rocket Battery", munitions: ["3C-High Explosive Rocket"], velocite: "Basse vélocité" }] },
  { name: "obrien_warsmith_v215", label: "O'Brien Warsmith v.215", pv: 3250, resistance: "Blindage T2", blindage: 100000, armement: [{ arme: "2 x 40mm Cannon", munitions: ["40mm"], velocite: "Normale" }] },
  { name: "collins_cannon_68mm", label: "Collins Cannon 68mm", pv: 2850, resistance: "Blindage T2", blindage: null, armement: [{ arme: "68mm Cannon", munitions: ["68mm"], velocite: "Normale" }] },
  { name: "duncans_coin_14_5mm", label: "Duncan's Coin 14.5mm", pv: 1600, resistance: "Blindage T2", blindage: null, armement: [{ arme: "Anti-Tank Rifle", munitions: ["14.5mm"], velocite: "Haute vélocité" }] },
  { name: "balfour_wolfhound_40mm", label: "Balfour Wolfhound 40mm", pv: 2850, resistance: "Blindage T2", blindage: null, armement: [{ arme: "40mm Cannon", munitions: ["40mm"], velocite: "Normale" }] },
  { name: "rycker_4_3f_wasp_nest", label: "Rycker 4/3-F Wasp Nest", pv: 1000, resistance: "Blindage T1", blindage: null, armement: [{ arme: "4C-Fire Rockets Battery", munitions: ["4C-Fire Rocket"], velocite: "Basse vélocité" }] },
  { name: "swallowtail_988_127_2", label: "Swallowtail 988/127-2", pv: 1850, resistance: "Blindage T2", blindage: null, armement: [{ arme: "12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Haute vélocité" }] },
  { name: "balfour_falconer_250mm", label: "Balfour Falconer 250mm", pv: 2850, resistance: "Blindage T2", blindage: null, armement: [{ arme: "250mm Mortar", munitions: ["250mm “Purity” Shell"], velocite: "Basse vélocité" }] },
  { name: "dunne_dousing_engine_3r", label: "Dunne Dousing Engine 3r", pv: 750, resistance: "Véhicule léger", blindage: null, armement: [{ arme: "Water Cannon", munitions: ["Water"], velocite: "Normale" }] },
  { name: "dunne_fuelrunner_2d", label: "Dunne Fuelrunner 2d", pv: 1125, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "niska_mk1_gun_motor_carriage", label: "Niska Mk. I Gun Motor Carriage", pv: 1500, resistance: "Blindage T1", blindage: 4600, armement: [{ arme: "Tripod Mount", munitions: [], velocite: "Normale" }] },
  { name: "niska_mk2_blinder", label: "Niska Mk. II Blinder", pv: 1500, resistance: "Blindage T1", blindage: 4600, armement: [{ arme: "68mm Cannon", munitions: ["68mm"], velocite: "Normale" }] },
  { name: "niska_mk3_scar_twin", label: "Niska Mk. III Scar Twin", pv: 1500, resistance: "Blindage T1", blindage: 4600, armement: [{ arme: "2 x 7.92mm Machine Gun", munitions: ["7.92mm"], velocite: "Normale" }] },
  { name: "niska_rycker_mk9_skycaller", label: "Niska-Rycker Mk. IX Skycaller", pv: 1500, resistance: "Blindage T1", blindage: 4600, armement: [{ arme: "4C-Fire Rockets Battery", munitions: ["4C-Fire Rocket"], velocite: "Basse vélocité" }] },
  { name: "faden_augur_relay_bike", label: "Faden & Co. Augur Relay Bike", pv: 900, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "balfour_rampart_68mm", label: "Balfour Rampart 68mm", pv: 4000, resistance: "Blindage T2", blindage: null, armement: [{ arme: "68mm Cannon", munitions: ["68mm"], velocite: "Haute vélocité" }] },
  { name: "cnute_cliffwrest", label: "Cnute Cliffwrest", pv: 1150, resistance: "Blindage T1", blindage: 3000, armement: null },
  { name: "mulloy_lpc", label: "Mulloy LPC", pv: 1000, resistance: "Blindage T1", blindage: 5450, armement: null },
  { name: "balfour_stockade_75mm", label: "Balfour Stockade 75mm", pv: 5000, resistance: "Blindage T2", blindage: null, armement: [{ arme: "75mm Cannon", munitions: ["75mm"], velocite: "Haute vélocité" }] },
  { name: "drummond_100a", label: "Drummond 100a", pv: 1150, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "drummond_loscann_55c", label: "Drummond Loscann 55c", pv: 900, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "drummond_spitfire_100d", label: "Drummond Spitfire 100d", pv: 1150, resistance: "Véhicule léger", blindage: null, armement: [{ arme: "7.92mm Machine Gun", munitions: ["7.92mm"], velocite: "Normale" }] },
  { name: "kivela_power_wheel_80_1", label: "Kivela Power Wheel 80-1", pv: 300, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "dunne_caravaner_2f", label: "Dunne Caravaner 2f", pv: 600, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "dunne_landrunner_12c", label: "Dunne Landrunner 12c", pv: 900, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "dunne_leatherback_2a", label: "Dunne Leatherback 2a", pv: 1250, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "dunne_loadlugger_3c", label: "Dunne Loadlugger 3c", pv: 1000, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "dunne_transport", label: "Dunne Transport", pv: 900, resistance: "Véhicule léger", blindage: null, armement: null },
];

const WARDEN_TANK: VehicleElement[] = [
  { name: "silverhand_mk4", label: "Silverhand - Mk. IV", pv: 3100, resistance: "Blindage T2", blindage: 17000, armement: [{ arme: "40mm Cannon", munitions: ["40mm"], velocite: "Normale" }, { arme: "68mm Cannon", munitions: ["68mm"], velocite: "Normale" }] },
  { name: "silverhand_chieftain_mk6", label: "Silverhand Chieftain - Mk. VI", pv: 3100, resistance: "Blindage T2", blindage: 15000, armement: [{ arme: "12.7mm Twin Barrel Machine Gun", munitions: ["12.7mm"], velocite: "Haute vélocité" }, { arme: "250mm Mortar", munitions: ["250mm “Purity” Shell"], velocite: "Basse vélocité" }] },
  { name: "silverhand_lordscar_mk10", label: "Silverhand Lordscar - Mk. X", pv: 3100, resistance: "Blindage T2", blindage: 14500, armement: [{ arme: "94.5mm Cannon", munitions: ["94.5mm"], velocite: "Normale" }] },
  { name: "flood_juggernaut_mk7", label: "Flood Juggernaut Mk. VII", pv: 5100, resistance: "Blindage T2", blindage: 16250, armement: [{ arme: "75mm Cannon", munitions: ["75mm"], velocite: "Normale" }, { arme: "Heavy Flamethrower", munitions: ["Flame Ammo"], velocite: "Normale" }] },
  { name: "flood_mk1", label: "Flood Mk. I", pv: 5100, resistance: "Blindage T2", blindage: 15650, armement: [{ arme: "75mm Cannon", munitions: ["75mm"], velocite: "Normale" }, { arme: "12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "flood_mk9_stain", label: "Flood Mk. IX Stain", pv: 4800, resistance: "Blindage T2", blindage: 12000, armement: [{ arme: "150mm Heavy Artillery Cannon", munitions: ["150mm"], velocite: "Basse vélocité" }] },
  { name: "flood_veilcleave_mk10", label: "Flood Veilcleave Mk. X", pv: 5100, resistance: "Blindage T2", blindage: 15650, armement: [{ arme: "921 Ogre Rockets Battery", munitions: ["921 Ogre Rocket"], velocite: "Normale" }, { arme: "40mm Cannon", munitions: ["40mm"], velocite: "Normale" }] },
  { name: "gallagher_brigand_mk1", label: "Gallagher Brigand Mk. I", pv: 2950, resistance: "Blindage T2", blindage: 11000, armement: [{ arme: "30mm Cannon", munitions: ["30mm"], velocite: "Normale" }, { arme: "7.92mm Machine Gun", munitions: ["7.92mm"], velocite: "Normale" }] },
  { name: "gallagher_highwayman_mk3", label: "Gallagher Highwayman Mk. III", pv: 2950, resistance: "Blindage T2", blindage: 11000, armement: [{ arme: "Dual 14.5mm Cannon", munitions: ["14.5mm"], velocite: "Normale" }, { arme: "12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "gallagher_outlaw_mk2", label: "Gallagher Outlaw Mk. II", pv: 2950, resistance: "Blindage T2", blindage: 11000, armement: [{ arme: "40mm Long Barrel Cannon", munitions: ["40mm"], velocite: "Haute vélocité" }, { arme: "7.92mm Hull Machine Gun", munitions: ["7.92mm"], velocite: "Normale" }] },
  { name: "gallagher_thornfall_mk6", label: "Gallagher Thornfall Mk. VI", pv: 2650, resistance: "Blindage T2", blindage: 11000, armement: [{ arme: "7.92mm Machine Gun", munitions: ["7.92mm"], velocite: "Normale" }, { arme: "Bonesaw Mortar Launchers", munitions: ["ARC⧸RPG"], velocite: "Normale" }] },
  { name: "noble_firebrand_mk17", label: "Noble Firebrand Mk. XVII", pv: 2200, resistance: "Blindage T2", blindage: 17650, armement: [{ arme: "Heavy Flamethrower", munitions: ["Flame Ammo"], velocite: "Normale" }] },
  { name: "noble_widow_mk14", label: "Noble Widow MK. XIV", pv: 2200, resistance: "Blindage T2", blindage: 17650, armement: [{ arme: "68mm Cannon", munitions: ["68mm"], velocite: "Haute vélocité" }] },
  { name: "devitt_ironhide_mk4", label: "Devitt Ironhide Mk. IV", pv: 1950, resistance: "Blindage T2", blindage: 14000, armement: [{ arme: "40mm Cannon", munitions: ["40mm"], velocite: "Normale" }] },
  { name: "devitt_mk3", label: "Devitt Mk. III", pv: 1950, resistance: "Blindage T2", blindage: 10000, armement: [{ arme: "40mm Cannon", munitions: ["40mm"], velocite: "Normale" }] },
  { name: "devitt_caine_mk4_mmr", label: "Devitt-Caine Mk. IV MMR", pv: 1950, resistance: "Blindage T2", blindage: 10000, armement: [{ arme: "Mortar", munitions: ["Mortar Shell", "Shrapnel Mortar Shell", "Flare Mortar Shell", "Incendiary Mortar Shell"], velocite: "Basse vélocité" }] },
  { name: "sharkey_devitt_birdeater_mk1", label: "Sharkey-Devitt Birdeater Mk. I", pv: 1950, resistance: "Blindage T2", blindage: 9100, armement: [{ arme: "Twin-Barrel Anti-Air Cannon", munitions: ["Absol Anti-Aircraft Rounds"], velocite: "Normale" }] },
  { name: "king_gallant_mk2", label: "King Gallant Mk. II", pv: 1350, resistance: "Blindage T2", blindage: 8500, armement: [{ arme: "30mm Cannon", munitions: ["30mm"], velocite: "Normale" }] },
  { name: "king_jester_mk1_1", label: "King Jester Mk. I-1", pv: 1350, resistance: "Blindage T2", blindage: 6500, armement: [{ arme: "Shatter Missile Battery", munitions: ["Shatter Missile"], velocite: "Basse vélocité" }] },
  { name: "king_spire_mk1", label: "King Spire Mk. I", pv: 1350, resistance: "Blindage T2", blindage: 8000, armement: [{ arme: "12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "cullen_predator_mk3", label: "Cullen Predator Mk. III", pv: 12000, resistance: "Blindage T2", blindage: 17650, armement: [{ arme: "94.5mm Cannon", munitions: ["94.5mm"], velocite: "Haute vélocité" }, { arme: "2 x Quad Grenade Launcher", munitions: ["Tremola Grenade GPb-1", "PT-815 Smoke Grenade", "Green Ash Grenade", "A3 Harpa Fragmentation Grenade", "B2 Varsi Anti-Tank Grenade"], velocite: "Normale" }] },

];

const WARDEN_SHIP: VehicleElement[] = [
  { name: "mercy", label: "Mercy", pv: 74750, resistance: "Coque lourde T1", blindage: 74750, armement: [{ arme: "2 x 20mm Machine Gun", munitions: ["20mm"], velocite: "Haute vélocité" }, { arme: "2 x 12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "callahan", label: "Callahan", pv: 85960, resistance: "Coque lourde T1", blindage: 74750, armement: [{ arme: "3 x Twin 150mm Cannon", munitions: ["150mm"], velocite: "Basse vélocité" }, { arme: "2 x Twin 120mm Cannon", munitions: ["120mm"], velocite: "Basse vélocité" }, { arme: "4 x 30mm Deck Gun", munitions: ["30mm"], velocite: "Normale" }, { arme: "2 x 12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "ronan_74b1_gunship", label: "74b-1 Ronan Gunship", pv: 1650, resistance: "Coque T2", blindage: 9500, armement: [{ arme: "Mortar Cannon", munitions: ["Mortar Shell", "Shrapnel Mortar Shell", "Flare Mortar Shell", "Incendiary Mortar Shell"], velocite: "Basse vélocité" }, { arme: "2 x Tripod Mount", munitions: [], velocite: "Normale" }] },
  { name: "ronan_68a4_fathomer", label: "68A-4 Ronan Fathomer", pv: 1750, resistance: "Coque T1", blindage: 7500, armement: [{ arme: "20mm Quad Machine Gun", munitions: ["20mm"], velocite: "Normale" }] },
  { name: "macconmara_shorerunner", label: "MacConmara Shorerunner", pv: 2250, resistance: "Coque T1", blindage: 5450, armement: null },
  { name: "rinnspeir_reefward_patrol_boat", label: "Rinnspeir Reefward Patrol Boat", pv: 1750, resistance: "Coque T1", blindage: 7500, armement: [{ arme: "Mini Depth Charge launcher", munitions: ["Model-8 “Kappa”"], velocite: "Normale" }] },
  { name: "blacksteele", label: "Blacksteele", pv: 41400, resistance: "Coque lourde T1", blindage: 34500, armement: [{ arme: "2 x 120mm Cannon", munitions: ["120mm"], velocite: "Basse vélocité" }, { arme: "2 x 68mm Cannon", munitions: ["68mm"], velocite: "Normale" }, { arme: "Quad Depth Charge Launcher", munitions: ["Model-7 “Evie”"], velocite: "Normale" }, { arme: "2 x 12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "hodari", label: "Hodari", pv: 1750, resistance: "Coque T1", blindage: 9100, armement: [{ arme: "Mini Torpedo Tubes", munitions: ["Quillback Torpedo"], velocite: "Normale" }, { arme: "12.7mm Defensive Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "ronan_81ff_blackguard", label: "81f-f Ronan Blackguard", pv: 2000, resistance: "Coque T2", blindage: 9500, armement: [{ arme: "250mm Heavy Mortar", munitions: ["250mm “Fury” Shell"], velocite: "Basse vélocité" }] },
  { name: "nakki", label: "Nakki", pv: 21275, resistance: "Coque lourde T1", blindage: 21275, armement: [{ arme: "2 x Torpedo Tube", munitions: ["Moray Torpedo"], velocite: "Basse vélocité" }, { arme: "Twin 68mm Cannon", munitions: ["68mm"], velocite: "Normale" }] },
];

const WARDEN_PLANE: VehicleElement[] = [
  { name: "tulka_i19_white_raven", label: "Tulka I1.9 White Raven", pv: 5750, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "20mm Triple Machine Gun", munitions: ["20mm"], velocite: "Haute vélocité" }] },
  { name: "luminary_mk4_herald", label: "Luminary Mk. IV Herald", pv: 300, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "20mm Anti-Aircraft Machine Gun", munitions: ["20mm"], velocite: "Normale" }, { arme: "Mini Torpedoes", munitions: ["Quillback Torpedo"], velocite: "Normale" }] },
  { name: "luminary_mk2_harbinger", label: "Luminary Mk. II Harbinger", pv: 6000, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "20mm Twin Machine Gun", munitions: ["20mm"], velocite: "Normale" }, { arme: "Repeating 14.5mm Cannon", munitions: ["14.5mm"], velocite: "Haute vélocité" }] },
  { name: "rinnspeir_ornitier_gunship", label: "Rinnspeir Ornitier-Class Gunship", pv: 2050, resistance: "Coque T1", blindage: 9100, armement: [{ arme: "Twin RPG Launcher", munitions: ["RPG"], velocite: "Normale" }, { arme: "2 x 30mm Twin Cannon", munitions: ["30mm"], velocite: "Normale" }] },
  { name: "tulka_p4_welkinrive", label: "Tulka P4 Welkinrive", pv: 10000, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "Mark II Raidbreaker Bomb Bay", munitions: ["Mark II Raidbreaker"], velocite: "Normale" }, { arme: "12.7mm Defensive MG Turret", munitions: ["12.7mm"], velocite: "Normale" }, { arme: "12.7mm Defensive Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "tulka_s2_wyvern", label: "Tulka S2 Wyvern", pv: 5750, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "Cloud Tooth Rocket Battery", munitions: ["Cloud Tooth Rocket"], velocite: "Normale" }, { arme: "Dual 12.7mm Defensive Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "luminary_mk6_emissary", label: "Luminary Mk. VI Emissary", pv: 300, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "20mm Anti-Aircraft Machine Gun", munitions: ["20mm"], velocite: "Normale" }, { arme: "Surface Water Mine", munitions: ["E681-B Hullbreaker Mine"], velocite: "Normale" }] },
  { name: "m925_austringer_man_o_war", label: "M925 Austringer Man-O-War", pv: 7000, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "Tenta Torpedoes", munitions: ["Tenta Torpedo"], velocite: "Normale" }, { arme: "12.7mm Defensive Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "rinnspeir_mk1_zealot", label: "Rinnspeir Mk. I Zealot", pv: 7000, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "12.7mm Defensive Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
];

const COLO_VEHICLE: VehicleElement[] = [
  { name: "r12_salus", label: "R-12 - \"Salus\" Ambulance", pv: 750, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "t3_xiphos", label: "T3 \"Xiphos\"", pv: 1250, resistance: "Blindage T1", blindage: 2100, armement: [{ arme: "7.92mm Twin-Barrel Machine Gun", munitions: ["7.92mm"], velocite: "Normale" }] },
  { name: "t5_percutio", label: "T5 \"Percutio\"", pv: 1250, resistance: "Blindage T1", blindage: 2100, armement: [{ arme: "14.5mm Anti-Tank Rifle", munitions: ["14.5mm"], velocite: "Normale" }] },
  { name: "t8_gemini", label: "T8 \"Gemini\"", pv: 1250, resistance: "Blindage T1", blindage: 2350, armement: [{ arme: "Twin RPG Launchers", munitions: ["RPG"], velocite: "Normale" }] },
  { name: "aegis_steelbreaker_k5a", label: "Aegis Steelbreaker K5a", pv: 4000, resistance: "Blindage T2", blindage: 100000, armement: [{ arme: "40mm Cannon", munitions: ["40mm"], velocite: "Normale" }, { arme: "2 x 12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "120_68_koronides", label: "120-68 \"Koronides\" Field Gun", pv: 1000, resistance: "Blindage T1", blindage: null, armement: [{ arme: "120mm Light Artillery Cannon", munitions: ["120mm"], velocite: "Basse vélocité" }] },
  { name: "aa2_battering_ram", label: "AA-2 Battering Ram", pv: 2850, resistance: "Blindage T2", blindage: null, armement: [{ arme: "68mm Cannon", munitions: ["68mm"], velocite: "Normale" }] },
  { name: "ga6_cestus", label: "GA6 \"Cestus\"", pv: 1600, resistance: "Blindage T2", blindage: null, armement: [{ arme: "Anti-Tank Rifle", munitions: ["14.5mm"], velocite: "Normale" }] },
  { name: "g40_sagittarii", label: "G40 \"Sagittarii\"", pv: 1850, resistance: "Blindage T2", blindage: null, armement: [{ arme: "12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Haute vélocité" }] },
  { name: "30_250_tisiphone", label: "30-250 \"Tisiphone\" Field Cannon", pv: 2450, resistance: "Blindage T2", blindage: null, armement: [{ arme: "250mm Mortar", munitions: ["250mm “Purity” Shell"], velocite: "Basse vélocité" }] },
  { name: "r12b_salva", label: "R-12b - \"Salva\" Flame Truck", pv: 750, resistance: "Véhicule léger", blindage: null, armement: [{ arme: "Water Cannon", munitions: ["Water"], velocite: "Normale" }] },
  { name: "rr3_stolon", label: "RR-3 \"Stolon\" Tanker", pv: 1125, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "hha_javelin", label: "HH-a \"Javelin\"", pv: 1350, resistance: "Blindage T1", blindage: 3200, armement: [{ arme: "Tripod Mount", munitions: [], velocite: "Normale" }] },
  { name: "hhb_hoplite", label: "HH-b \"Hoplite\"", pv: 1500, resistance: "Blindage T1", blindage: 4600, armement: [{ arme: "Tripod Mount", munitions: [], velocite: "Normale" }] },
  { name: "hhd_peltast", label: "HH-d \"Peltast\"", pv: 1350, resistance: "Blindage T1", blindage: 3200, armement: [{ arme: "Mortar", munitions: ["Mortar Shell", "Shrapnel Mortar Shell", "Flare Mortar Shell", "Incendiary Mortar Shell"], velocite: "Basse vélocité" }] },
  { name: "40_45_smelter", label: "40-45 \"Smelter\"", pv: 4000, resistance: "Blindage T2", blindage: null, armement: [{ arme: "40mm Cannon", munitions: ["40mm"], velocite: "Haute vélocité" }] },
  { name: "au_a150_taurine_rigger", label: "AU-A150 Taurine Rigger", pv: 1150, resistance: "Blindage T1", blindage: 3000, armement: null },
  { name: "ab11_doru", label: "AB-11 \"Doru\"", pv: 1000, resistance: "Blindage T1", blindage: 5450, armement: [{ arme: "12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "ab8_acheron", label: "AB-8 \"Acheron\"", pv: 1000, resistance: "Blindage T1", blindage: 5450, armement: null },
  { name: "945g_stygian_bolt", label: "945g \"Stygian Bolt\"", pv: 5000, resistance: "Blindage T2", blindage: null, armement: [{ arme: "94.5mm Cannon", munitions: ["94.5mm"], velocite: "Haute vélocité" }] },
  { name: "40_250_alekto", label: "40-250 \"Alekto\" Heavy Cannon", pv: 3750, resistance: "Blindage T2", blindage: null, armement: [{ arme: "250mm Mortar", munitions: ["250mm “Fury” Shell"], velocite: "Basse vélocité" }] },
  { name: "uv05a_argonaut", label: "UV-05a \"Argonaut\"", pv: 900, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "uv24_icarus", label: "UV-24 \"Icarus\"", pv: 1300, resistance: "Véhicule léger", blindage: null, armement: [{ arme: "RPG Launcher", munitions: ["RPG"], velocite: "Normale" }] },
  { name: "uv5c_odyssey", label: "UV-5c \"Odyssey\"", pv: 1250, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "00ms_stinger", label: "00MS \"Stinger\"", pv: 300, resistance: "Véhicule léger", blindage: null, armement: [{ arme: "7.92mm Machine Gun", munitions: ["7.92mm"], velocite: "Normale" }] },
  { name: "03mm_caster", label: "03MM \"Caster\"", pv: 300, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "r15_chariot", label: "R-15 - \"Chariot\"", pv: 600, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "r1_hauler", label: "R-1 Hauler", pv: 900, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "r17_retiarius", label: "R-17 \"Retiarius\" Skirmisher", pv: 900, resistance: "Véhicule léger", blindage: null, armement: [{ arme: "3C-High Explosive Rocket Battery", munitions: ["3C-High Explosive Rocket"], velocite: "Basse vélocité" }] },
  { name: "r5_atlas", label: "R-5 \"Atlas\" Hauler", pv: 1000, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "r5b_sisyphus", label: "R-5b \"Sisyphus\" Hauler", pv: 900, resistance: "Véhicule léger", blindage: null, armement: null },
  { name: "r9_speartip", label: "R-9 \"Speartip\" Escort", pv: 900, resistance: "Véhicule léger", blindage: null, armement: [{ arme: "7.92mm Machine Gun", munitions: ["7.92mm"], velocite: "Normale" }] },
];

const COLO_TANK: VehicleElement[] = [
  { name: "85ka_spatha", label: "85K-a \"Spatha\"", pv: 3650, resistance: "Blindage T2", blindage: 13550, armement: [{ arme: "40mm Cannon", munitions: ["40mm"], velocite: "Haute vélocité" }] },
  { name: "85kb_falchion", label: "85K-b \"Falchion\"", pv: 3650, resistance: "Blindage T2", blindage: 12725, armement: [{ arme: "40mm Cannon", munitions: ["40mm"], velocite: "Normale" }] },
  { name: "85vg_talos", label: "85V-g \"Talos\"", pv: 4000, resistance: "Blindage T2", blindage: 13550, armement: [{ arme: "75mm Cannon", munitions: ["75mm"], velocite: "Normale" }] },
  { name: "86ka_bardiche", label: "86K-a \"Bardiche\"", pv: 4000, resistance: "Blindage T2", blindage: 15650, armement: [{ arme: "68mm Short-Barrel Cannon", munitions: ["68mm"], velocite: "Normale" }, { arme: "12.7mm Coaxial Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "86kc_ranseur", label: "86K-c \"Ranseur\"", pv: 4000, resistance: "Blindage T2", blindage: 15650, armement: [{ arme: "12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Haute vélocité" }, { arme: "Quad Mounted RPG Launcher", munitions: ["RPG"], velocite: "Normale" }] },
  { name: "90tv_nemesis", label: "90T-v \"Nemesis\"", pv: 3650, resistance: "Blindage T2", blindage: 10500, armement: [{ arme: "68mm Cannon", munitions: ["68mm"], velocite: "Normale" }, { arme: "Quad Grenade Launcher", munitions: ["Tremola Grenade GPb-1"], velocite: "Normale" }] },
  { name: "lance_25_hasta", label: "Lance-25 \"Hasta\"", pv: 6250, resistance: "Blindage T2", blindage: 15650, armement: [{ arme: "94.5mm Cannon", munitions: ["94.5mm"], velocite: "Normale" }] },
  { name: "lance_36", label: "Lance-36", pv: 6250, resistance: "Blindage T2", blindage: 15650, armement: [{ arme: "75mm Cannon", munitions: ["75mm"], velocite: "Normale" }, { arme: "12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Haute vélocité" }] },
  { name: "lance_46_sarissa", label: "Lance-46 \"Sarissa\"", pv: 6250, resistance: "Blindage T2", blindage: 12000, armement: [{ arme: "150mm Heavy Artillery Cannon", munitions: ["150mm"], velocite: "Basse vélocité" }] },
  { name: "hc2_scorpion", label: "HC-2 \"Scorpion\"", pv: 3300, resistance: "Blindage T2", blindage: 9800, armement: [{ arme: "2 x 12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Haute vélocité" }] },
  { name: "h10_pelekys", label: "H-10 \"Pelekys\"", pv: 1750, resistance: "Blindage T2", blindage: 7250, armement: [{ arme: "68mm Cannon", munitions: ["68mm"], velocite: "Normale" }] },
  { name: "h19_vulcan", label: "H-19 \"Vulcan\"", pv: 1950, resistance: "Blindage T2", blindage: 9100, armement: [{ arme: "Flamethrower", munitions: ["Flame Ammo"], velocite: "Normale" }] },
  { name: "h5_hatchet", label: "H-5 \"Hatchet\"", pv: 1950, resistance: "Blindage T2", blindage: 9100, armement: [{ arme: "40mm Cannon", munitions: ["40mm"], velocite: "Normale" }] },
  { name: "h8_kranesca", label: "H-8 \"Kranesca\"", pv: 2250, resistance: "Blindage T2", blindage: 9100, armement: [{ arme: "40mm Cannon", munitions: ["40mm"], velocite: "Normale" }] },
  { name: "ha1_sagaris", label: "HA-1 \"Sagaris\"", pv: 1950, resistance: "Blindage T2", blindage: 9100, armement: [{ arme: "Twin-Barrel Anti-Air Cannon", munitions: ["Absol Anti-Aircraft Rounds"], velocite: "Normale" }] },
  { name: "hc7_ballista", label: "HC-7 \"Ballista\"", pv: 3300, resistance: "Blindage T2", blindage: 11500, armement: [{ arme: "250mm Mortar", munitions: ["250mm “Purity” Shell"], velocite: "Basse vélocité" }] },
  { name: "o75b_ares", label: "O-75b \"Ares\"", pv: 9250, resistance: "Blindage T2", blindage: 15650, armement: [{ arme: "Double-Barrelled 75mm Cannon", munitions: ["75mm"], velocite: "Normale" }] },
  { name: "t12_actaeon", label: "T12 \"Actaeon\" Tankette", pv: 1150, resistance: "Blindage T2", blindage: 7200, armement: [{ arme: "12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "t13_deioneus", label: "T13 \"Deioneus\" Rocket Battery", pv: 1350, resistance: "Blindage T2", blindage: 7200, armement: [{ arme: "4C-Fire Rockets Battery", munitions: ["4C-Fire Rocket"], velocite: "Basse vélocité" }] },
  { name: "t14_vesta", label: "T14 \"Vesta\" Tankette", pv: 1350, resistance: "Blindage T2", blindage: 7200, armement: [{ arme: "Flamethrower", munitions: ["Flame Ammo"], velocite: "Normale" }] },
  { name: "t20_ixion", label: "T20 \"Ixion\" Tankette", pv: 1350, resistance: "Blindage T2", blindage: 7200, armement: [{ arme: "30mm Cannon", munitions: ["30mm"], velocite: "Normale" }] },
];

const COLO_PLANE: VehicleElement[] = [
  { name: "a51_venti_daedalus", label: "A51 Venti \"Daedalus\"", pv: 300, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "20mm Anti-Aircraft Machine Gun", munitions: ["20mm"], velocite: "Normale" }, { arme: "Surface Water Mine", munitions: ["E681-B Hullbreaker Mine"], velocite: "Normale" }] },
  { name: "mergo_4_myrmidon", label: "Mergo-4 \"Myrmidon\"", pv: 5500, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "912 Shrike Rounds Bomb", munitions: ["912 Shrike Rounds"], velocite: "Normale" }, { arme: "Dual 12.7mm Defensive Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "daimon_ak5_harpy", label: "Daimon aK-5 \"Harpy\"", pv: 6500, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "Quad 14.5mm Anti Tank Rifles", munitions: ["14.5mm"], velocite: "Haute vélocité" }, { arme: "Twin 20mm Defensive Machine Guns", munitions: ["20mm"], velocite: "Normale" }] },
  { name: "toxot_902_blind_silver", label: "Toxot-902 \"Blind Silver\"", pv: 5500, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "20mm Twin Machine Gun", munitions: ["20mm"], velocite: "Normale" }] },
  { name: "strider", label: "Strider", pv: 2300, resistance: "Coque T1", blindage: 8500, armement: [{ arme: "40mm Cannon", munitions: ["40mm"], velocite: "Normale" }, { arme: "30mm Cannon", munitions: ["30mm"], velocite: "Normale" }, { arme: "2 x 12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "v1_tzykalia", label: "V-1 Tzykalia", pv: 10000, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "Mark II Raidbreaker Bomb Bay", munitions: ["Mark II Raidbreaker"], velocite: "Normale" }, { arme: "12.7mm Defensive MG Turret", munitions: ["12.7mm"], velocite: "Normale" }, { arme: "2 x 12.7mm Defensive Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "a59_venti_perdix", label: "A59 Venti \"Perdix\"", pv: 300, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "20mm Anti-Aircraft Machine Gun", munitions: ["20mm"], velocite: "Normale" }, { arme: "Mini Torpedoes", munitions: ["Quillback Torpedo"], velocite: "Normale" }] },
  { name: "v5b_pegasus", label: "V-5b Pegasus", pv: 7000, resistance: "Blindage aéronef", blindage: null, armement: [{ arme: "12.7mm Defensive Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
];

const COLO_SHIP: VehicleElement[] = [
  { name: "poseidon", label: "Poseidon", pv: 78050, resistance: "Coque lourde T1", blindage: 78050, armement: [{ arme: "4 x 20mm Machine Gun", munitions: ["20mm"], velocite: "Haute vélocité" }] },
  { name: "titan", label: "Titan", pv: 85960, resistance: "Coque lourde T1", blindage: 66000, armement: [{ arme: "2 x Triple 150mm Cannon", munitions: ["150mm"], velocite: "Basse vélocité" }, { arme: "Twin 120mm Cannon", munitions: ["120mm"], velocite: "Basse vélocité" }, { arme: "2 x 68mm Cannon", munitions: ["68mm"], velocite: "Normale" }, { arme: "2 x 12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "conqueror", label: "Conqueror", pv: 46200, resistance: "Coque lourde T1", blindage: 38500, armement: [{ arme: "2 x Twin 120mm Cannon", munitions: ["120mm"], velocite: "Basse vélocité" }, { arme: "Twin 68mm Cannon", munitions: ["68mm"], velocite: "Normale" }, { arme: "2 x Depth Charge Launcher", munitions: ["Model-7 “Evie”"], velocite: "Normale" }, { arme: "2 x 12.7mm Machine Gun", munitions: ["12.7mm"], velocite: "Normale" }] },
  { name: "type_c_charon", label: "Type C - \"Charon\"", pv: 1850, resistance: "Coque T2", blindage: 9100, armement: [{ arme: "Mortar Cannon", munitions: ["Mortar Shell", "Shrapnel Mortar Shell", "Flare Mortar Shell", "Incendiary Mortar Shell"], velocite: "Basse vélocité" }, { arme: "2 x Tripod Mount", munitions: [], velocite: "Normale" }] },
  { name: "k81e_sombre", label: "K-81e \"Sombre\"", pv: 1500, resistance: "Coque T1", blindage: 7000, armement: [{ arme: "20mm Quad Machine Gun", munitions: ["20mm"], velocite: "Normale" }] },
  { name: "interceptor_pa12", label: "Interceptor PA-12", pv: 2250, resistance: "Coque T1", blindage: 5450, armement: null },
  { name: "type_b_lucian", label: "Type B - \"Lucian\"", pv: 1800, resistance: "Coque T2", blindage: 9100, armement: [{ arme: "Shatter Missile Battery", munitions: ["Shatter Missile"], velocite: "Basse vélocité" }] },
  { name: "acb_trident", label: "AC-b \"Trident\"", pv: 28500, resistance: "Coque lourde T1", blindage: 28500, armement: [{ arme: "2 x Torpedo Tube", munitions: ["Moray Torpedo"], velocite: "Basse vélocité" }, { arme: "120mm Cannon", munitions: ["120mm"], velocite: "Basse vélocité" }] },
];

const OTHER_VEHICLE: Element[] = [
  { name: "flatbed", label: "flatbed" },
  { name: "smallTrain", label: "Petit Train" },
  { name: "largeTrain", label: "Grand Train" }
];

const PLANE = [...WARDEN_PLANE, ...COLO_PLANE];
const TANK = [...WARDEN_TANK, ...COLO_TANK];
const SHIP = [...WARDEN_SHIP, ...COLO_SHIP];
const VEHICLE = [...WARDEN_VEHICLE, ...COLO_VEHICLE];

const ALL_UNITS = [...PLANE, ...TANK, ...SHIP, ...VEHICLE];

const FRONT_STRUCTURE: Element[] = [
  { name: "reliq", label: "Base_Relique" },
  { name: "bob", label: "Base bunker" },
  { name: "pattern", label: "Pattern" },
  { name: "pillbox", label: "Pillbox" }
];

const BACK_STRUCTURE: Element[] = [
  { name: "facility", label: "Bâtiment Usine" }
];

const STRUCTURE = [...FRONT_STRUCTURE, ...BACK_STRUCTURE];

const RESOURCE: Element[] = [
  { name: "salvagex1500", label: "salvage x1500" },
  { name: "salvagex2000", label: "salvage x2000" },
  { name: "salvagex2500", label: "salvage x2500" },
  { name: "salvagex5000", label: "salvage x5000" },
  { name: "salvagex10000", label: "salvage x10000" },
  { name: "salvagex60000", label: "salvage x60000" },
  { name: "coalx1500", label: "coal x1500" },
  { name: "coalx2000", label: "coal x2000" },
  { name: "coalx2500", label: "coal x2500" },
  { name: "coalx5000", label: "coal x5000" },
  { name: "coalx10000", label: "coal x10000" },
  { name: "coalx60000", label: "coal x60000" },
  { name: "compox1500", label: "compo x1500" },
  { name: "compox2000", label: "compo x2000" },
  { name: "compox2500", label: "compo x2500" },
  { name: "compox5000", label: "compo x5000" },
  { name: "compox10000", label: "compo x10000" },
  { name: "compox60000", label: "compo x60000" },
  { name: "sulfurx1500", label: "soufre x1500" },
  { name: "sulfurx2000", label: "soufre x2000" },
  { name: "sulfurx2500", label: "soufre x2500" },
  { name: "sulfurx5000", label: "soufre x5000" },
  { name: "sulfurx10000", label: "soufre x10000" },
  { name: "sulfurx60000", label: "soufre x60000" },
];

const TRANSPORT: Element[] = [
  { name: "transportHauler", label: "hauler" },
  { name: "transportFlatbed", label: "Flatbed" },
  { name: "transportFreighter", label: "Freighter" },
  { name: "transportTrain", label: "Train" },
];

const ACTIONS_LIST: Action = 
{
    description: 'Actions',
    name: '',
    label: '',
    subActions: [
        {
            'name' : 'front',
            'label' : 'Front',
            'description' : 'Front',
            'subActions' : [
                {
                    'name' : 'kill',
                    'label' : 'Éliminer',
                    'description' : 'Éliminer',
                    'typeAction' : typeAction.ACTION_KILL,
                    'subActions' : [...ALL_UNITS, ...STRUCTURE, ...OTHER_VEHICLE]
                },
                {
                    'name' : 'steel',
                    'label' : 'Voler',
                    'description' : 'Voler',
                    'typeAction' : typeAction.ACTION_STEEL,
                    'subActions' : [...ALL_UNITS]
                },
                {
                    'name' : 'build',
                    'label' : 'Construire',
                    'description' : 'Construire',
                    'typeAction' : typeAction.ACTION_BUILD,
                    'subActions' : [...FRONT_STRUCTURE]
                }
            ]
        },
        {
            'name' : 'logi',
            'label' : 'Logistique',
            'typeAction' : typeAction.ACTION_BUILD,
            'subActions' : [
                {
                    'name' : 'craft',
                    'label' : 'Fabriquer',
                    'description' : 'Fabriquer',
                    'typeAction' : typeAction.ACTION_BUILD,
                    'subActions' : [...COLO_PLANE, ...OTHER_VEHICLE, ...COLO_PLANE, ...COLO_SHIP, ...COLO_VEHICLE]
                },
                {
                    'name' : 'mine',
                    'label' : 'Miner',
                    'description' : 'Miner',
                    'typeAction' : typeAction.ACTION_BUILD,
                    'subActions' : [...RESOURCE]
                },
                {
                    'name' : 'transport',
                    'label' : 'Transport',
                    'description' : 'Transport',
                    'typeAction' : typeAction.ACTION_BUILD,
                    'subActions' : [...TRANSPORT]
                }
            ]
        },
        {
            'name' : 'faci',
            'label' : 'Facility',
            'typeAction' : typeAction.ACTION_BUILD,
            'subActions' : [
                {
                    'name' : 'build',
                    'label' : 'Construire',
                    'description' : 'Construire',
                    'typeAction' : typeAction.ACTION_BUILD,
                    'subActions' : [...BACK_STRUCTURE]
                }
            ]
        }
    ]
}

const updateNameActionsList = (action: Action, parentName = ''): Action => {
    const updatedName = parentName ? `${parentName}.${action.name}` : action.name;
    
    return {
        ...action,
        name: updatedName,
        subActions: action.subActions 
            ? action.subActions.map(sub => updateNameActionsList(sub, updatedName))
            : undefined
    };
};

ACTIONS_LIST.subActions = ACTIONS_LIST.subActions?.map(action => updateNameActionsList(action));

export { COMMANDS_DIR, ACTIONS_LIST };