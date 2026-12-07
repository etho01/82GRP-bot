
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

export interface Action extends Element {
    typeAction?: typeAction;
    subActions?: Action[];
};

const WARDEN_VEHICLE: Element[] = [
  { name: "dunne_responder_3e", label: "Dunne Responder 3e" },
  { name: "obrien_v101_freeman", label: "O'Brien V.101 Freeman" },
  { name: "obrien_v110", label: "O'Brien V.110" },
  { name: "obrien_v113_gravekeeper", label: "O'Brien V.113 Gravekeeper" },
  { name: "obrien_v121_highlander", label: "O'Brien V.121 Highlander" },
  { name: "obrien_v130_wild_jack", label: "O'Brien V.130 Wild Jack" },
  { name: "obrien_v190_knave", label: "O'Brien V.190 Knave" },
  { name: "obrien_v200_squire", label: "O'Brien V.200 Squire" },
  { name: "obrien_warsmith_v215", label: "O'Brien Warsmith v.215" },
  { name: "collins_cannon_68mm", label: "Collins Cannon 68mm" },
  { name: "duncans_coin_14_5mm", label: "Duncan's Coin 14.5mm" },
  { name: "balfour_wolfhound_40mm", label: "Balfour Wolfhound 40mm" },
  { name: "rycker_4_3f_wasp_nest", label: "Rycker 4/3-F Wasp Nest" },
  { name: "swallowtail_988_127_2", label: "Swallowtail 988/127-2" },
  { name: "balfour_falconer_250mm", label: "Balfour Falconer 250mm" },
  { name: "dunne_dousing_engine_3r", label: "Dunne Dousing Engine 3r" },
  { name: "dunne_fuelrunner_2d", label: "Dunne Fuelrunner 2d" },
  { name: "niska_mk1_gun_motor_carriage", label: "Niska Mk. I Gun Motor Carriage" },
  { name: "niska_mk2_blinder", label: "Niska Mk. II Blinder" },
  { name: "niska_mk3_scar_twin", label: "Niska Mk. III Scar Twin" },
  { name: "niska_rycker_mk9_skycaller", label: "Niska-Rycker Mk. IX Skycaller" },
  { name: "faden_augur_relay_bike", label: "Faden & Co. Augur Relay Bike" },
  { name: "balfour_rampart_68mm", label: "Balfour Rampart 68mm" },
  { name: "cnute_cliffwrest", label: "Cnute Cliffwrest" },
  { name: "mulloy_lpc", label: "Mulloy LPC" },
  { name: "balfour_stockade_75mm", label: "Balfour Stockade 75mm" },
  { name: "drummond_100a", label: "Drummond 100a" },
  { name: "drummond_loscann_55c", label: "Drummond Loscann 55c" },
  { name: "drummond_spitfire_100d", label: "Drummond Spitfire 100d" },
  { name: "kivela_power_wheel_80_1", label: "Kivela Power Wheel 80-1" },
  { name: "dunne_caravaner_2f", label: "Dunne Caravaner 2f" },
  { name: "dunne_landrunner_12c", label: "Dunne Landrunner 12c" },
  { name: "dunne_leatherback_2a", label: "Dunne Leatherback 2a" },
  { name: "dunne_loadlugger_3c", label: "Dunne Loadlugger 3c" },
  { name: "dunne_transport", label: "Dunne Transport" },
];

const WARDEN_TANK: Element[] = [
  { name: "silverhand_mk4", label: "Silverhand - Mk. IV" },
  { name: "silverhand_chieftain_mk6", label: "Silverhand Chieftain - Mk. VI" },
  { name: "silverhand_lordscar_mk10", label: "Silverhand Lordscar - Mk. X" },
  { name: "flood_juggernaut_mk7", label: "Flood Juggernaut Mk. VII" },
  { name: "flood_mk1", label: "Flood Mk. I" },
  { name: "flood_mk9_stain", label: "Flood Mk. IX Stain" },
  { name: "flood_veilcleave_mk10", label: "Flood Veilcleave Mk. X" },
  { name: "gallagher_brigand_mk1", label: "Gallagher Brigand Mk. I" },
  { name: "gallagher_highwayman_mk3", label: "Gallagher Highwayman Mk. III" },
  { name: "gallagher_outlaw_mk2", label: "Gallagher Outlaw Mk. II" },
  { name: "gallagher_thornfall_mk6", label: "Gallagher Thornfall Mk. VI" },
  { name: "noble_firebrand_mk17", label: "Noble Firebrand Mk. XVII" },
  { name: "noble_widow_mk14", label: "Noble Widow MK. XIV" },
  { name: "devitt_ironhide_mk4", label: "Devitt Ironhide Mk. IV" },
  { name: "devitt_mk3", label: "Devitt Mk. III" },
  { name: "devitt_caine_mk4_mmr", label: "Devitt-Caine Mk. IV MMR" },
  { name: "sharkey_devitt_birdeater_mk1", label: "Sharkey-Devitt Birdeater Mk. I" },
  { name: "king_gallant_mk2", label: "King Gallant Mk. II" },
  { name: "king_jester_mk1_1", label: "King Jester Mk. I-1" },
  { name: "king_spire_mk1", label: "King Spire Mk. I" },
  { name: "cullen_predator_mk3", label: "Cullen Predator Mk. III" },
]

const WARDEN_SHIP: Element[] = [
  { name: "mercy", label: "Mercy" },
  { name: "callahan", label: "Callahan" },
  { name: "ronan_74b1_gunship", label: "74b-1 Ronan Gunship" },
  { name: "ronan_68a4_fathomer", label: "68A-4 Ronan Fathomer" },
  { name: "macconmara_shorerunner", label: "MacConmara Shorerunner" },
  { name: "rinnspeir_reefward_patrol_boat", label: "Rinnspeir Reefward Patrol Boat" },
  { name: "blacksteele", label: "Blacksteele" },
  { name: "hodari", label: "Hodari" },
  { name: "ronan_81ff_blackguard", label: "81f-f Ronan Blackguard" },
  { name: "nakki", label: "Nakki" },
];

const WARDEN_PLANE: Element[] = [
  { name: "tulka_i19_white_raven", label: "Tulka I1.9 White Raven" },
  { name: "luminary_mk4_herald", label: "Luminary Mk. IV Herald" },
  { name: "luminary_mk2_harbinger", label: "Luminary Mk. II Harbinger" },
  { name: "rinnspeir_ornitier_gunship", label: "Rinnspeir Ornitier-Class Gunship" },
  { name: "tulka_p4_welkinrive", label: "Tulka P4 Welkinrive" },
  { name: "tulka_s2_wyvern", label: "Tulka S2 Wyvern" },
  { name: "luminary_mk6_emissary", label: "Luminary Mk. VI Emissary" },
  { name: "m925_austringer_man_o_war", label: "M925 Austringer Man-O-War" },
  { name: "rinnspeir_mk1_zealot", label: "Rinnspeir Mk. I Zealot" },
];

const COLO_VEHICLE: Element[] = [
  { name: "r12_salus", label: "R-12 - \"Salus\" Ambulance" },
  { name: "t3_xiphos", label: "T3 \"Xiphos\"" },
  { name: "t5_percutio", label: "T5 \"Percutio\"" },
  { name: "t8_gemini", label: "T8 \"Gemini\"" },
  { name: "aegis_steelbreaker_k5a", label: "Aegis Steelbreaker K5a" },
  { name: "120_68_koronides", label: "120-68 \"Koronides\" Field Gun" },
  { name: "aa2_battering_ram", label: "AA-2 Battering Ram" },
  { name: "ga6_cestus", label: "GA6 \"Cestus\"" },
  { name: "g40_sagittarii", label: "G40 \"Sagittarii\"" },
  { name: "30_250_tisiphone", label: "30-250 \"Tisiphone\" Field Cannon" },
  { name: "r12b_salva", label: "R-12b - \"Salva\" Flame Truck" },
  { name: "rr3_stolon", label: "RR-3 \"Stolon\" Tanker" },
  { name: "hha_javelin", label: "HH-a \"Javelin\"" },
  { name: "hhb_hoplite", label: "HH-b \"Hoplite\"" },
  { name: "hhd_peltast", label: "HH-d \"Peltast\"" },
  { name: "40_45_smelter", label: "40-45 \"Smelter\"" },
  { name: "au_a150_taurine_rigger", label: "AU-A150 Taurine Rigger" },
  { name: "ab11_doru", label: "AB-11 \"Doru\"" },
  { name: "ab8_acheron", label: "AB-8 \"Acheron\"" },
  { name: "945g_stygian_bolt", label: "945g \"Stygian Bolt\"" },
  { name: "40_250_alekto", label: "40-250 \"Alekto\" Heavy Cannon" },
  { name: "uv05a_argonaut", label: "UV-05a \"Argonaut\"" },
  { name: "uv24_icarus", label: "UV-24 \"Icarus\"" },
  { name: "uv5c_odyssey", label: "UV-5c \"Odyssey\"" },
  { name: "00ms_stinger", label: "00MS \"Stinger\"" },
  { name: "03mm_caster", label: "03MM \"Caster\"" },
  { name: "r15_chariot", label: "R-15 - \"Chariot\"" },
  { name: "r1_hauler", label: "R-1 Hauler" },
  { name: "r17_retiarius", label: "R-17 \"Retiarius\" Skirmisher" },
  { name: "r5_atlas", label: "R-5 \"Atlas\" Hauler" },
  { name: "r5b_sisyphus", label: "R-5b \"Sisyphus\" Hauler" },
  { name: "r9_speartip", label: "R-9 \"Speartip\" Escort" },
];

const COLO_TANK: Element[] = [
  { name: "85ka_spatha", label: "85K-a \"Spatha\"" },
  { name: "85kb_falchion", label: "85K-b \"Falchion\"" },
  { name: "85vg_talos", label: "85V-g \"Talos\"" },
  { name: "86ka_bardiche", label: "86K-a \"Bardiche\"" },
  { name: "86kc_ranseur", label: "86K-c \"Ranseur\"" },
  { name: "90tv_nemesis", label: "90T-v \"Nemesis\"" },
  { name: "lance_25_hasta", label: "Lance-25 \"Hasta\"" },
  { name: "lance_36", label: "Lance-36" },
  { name: "lance_46_sarissa", label: "Lance-46 \"Sarissa\"" },
  { name: "hc2_scorpion", label: "HC-2 \"Scorpion\"" },
  { name: "h10_pelekys", label: "H-10 \"Pelekys\"" },
  { name: "h19_vulcan", label: "H-19 \"Vulcan\"" },
  { name: "h5_hatchet", label: "H-5 \"Hatchet\"" },
  { name: "h8_kranesca", label: "H-8 \"Kranesca\"" },
  { name: "ha1_sagaris", label: "HA-1 \"Sagaris\"" },
  { name: "hc7_ballista", label: "HC-7 \"Ballista\"" },
  { name: "o75b_ares", label: "O-75b \"Ares\"" },
  { name: "t12_actaeon", label: "T12 \"Actaeon\" Tankette" },
  { name: "t13_deioneus", label: "T13 \"Deioneus\" Rocket Battery" },
  { name: "t14_vesta", label: "T14 \"Vesta\" Tankette" },
  { name: "t20_ixion", label: "T20 \"Ixion\" Tankette" },
];

const COLO_PLANE: Element[] = [
  { name: "a51_venti_daedalus", label: "A51 Venti \"Daedalus\"" },
  { name: "mergo_4_myrmidon", label: "Mergo-4 \"Myrmidon\"" },
  { name: "daimon_ak5_harpy", label: "Daimon aK-5 \"Harpy\"" },
  { name: "toxot_902_blind_silver", label: "Toxot-902 \"Blind Silver\"" },
  { name: "strider", label: "Strider" },
  { name: "v1_tzykalia", label: "V-1 Tzykalia" },
  { name: "a59_venti_perdix", label: "A59 Venti \"Perdix\"" },
  { name: "v5b_pegasus", label: "V-5b Pegasus" },
];

const COLO_SHIP: Element[] = [
  { name: "poseidon", label: "Poseidon" },
  { name: "titan", label: "Titan" },
  { name: "conqueror", label: "Conqueror" },
  { name: "type_c_charon", label: "Type C - \"Charon\"" },
  { name: "k81e_sombre", label: "K-81e \"Sombre\"" },
  { name: "interceptor_pa12", label: "Interceptor PA-12" },
  { name: "type_b_lucian", label: "Type B - \"Lucian\"" },
  { name: "acb_trident", label: "AC-b \"Trident\"" },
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