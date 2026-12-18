import * as fs from 'node:fs';
import * as path from 'node:path';

// Construit la liste des véhicules Foxhole (Warden/Colonial x Véhicule/Char/Navire/Avion)
// et leurs statistiques (pv, résistance, blindage, armement) directement depuis l'API
// Cargo du wiki Foxhole (https://foxhole.wiki.gg), au lieu de constantes codées en dur.

const API_URL = 'https://foxhole.wiki.gg/api.php';
const IMAGES_URL = 'https://foxhole.wiki.gg/images/';
const CACHE_FILE = path.join(process.cwd(), 'data', 'foxholeVehicles.cache.json');

export interface Armement {
    arme: string;
    munitions: string[];
    velocite: Velocite;
}

export interface CoutMateriau {
    materiau: Materiau;
    quantite: number;
}

export interface VehicleData {
    name: string;
    label: string;
    pv: number | null;
    resistance: Resistance | null;
    blindage: number | null;
    armement: Armement[] | null;
    // Coût de production (matériaux nécessaires), null si inconnu du wiki
    cout: CoutMateriau[] | null;
}

export interface StructureData {
    name: string;
    label: string;
    categorie: StructureCategory;
    pv: number | null;
    // PV une fois retranché (seulement pour les structures transportables, ex: canons), sinon null
    pvRetranche: number | null;
    resistance: Resistance | null;
    // Coût de construction (matériaux nécessaires), null si inconnu du wiki
    cout: CoutMateriau[] | null;
}

export interface ArmeMeleeData {
    name: string;
    label: string;
    degat: number | null;
    // Coût de production (matériaux nécessaires), null si inconnu du wiki
    cout: CoutMateriau[] | null;
}

export interface ArmeInfanterieData {
    name: string;
    label: string;
    type: TypeArme;
    munitions: string[];
    // Coût de production (matériaux nécessaires), null si inconnu du wiki
    cout: CoutMateriau[] | null;
}

export interface MunitionData {
    name: string;
    label: string;
    // Dégâts de base d'un projectile / d'une charge, null si inconnu (ex: fumigène)
    degat: number | null;
    typeDegat: DamageType | null;
    // true : s'utilise sans arme (grenade, charge, mine, lance-roquette jetable...)
    // false : doit être tirée par une arme ou un véhicule
    utilisableSeul: boolean;
    // Coût de production (matériaux nécessaires), null si inconnu du wiki
    cout: CoutMateriau[] | null;
}

// Entrée de la liste ALL : un élément du jeu avec son nom anglais (nom du wiki) et français
export interface TraductionData {
    en: string;
    // Nom français du jeu ; identique au nom anglais quand le jeu ne le traduit pas (ex: noms propres)
    fr: string;
    categorie: CategorieElement;
    // URL de l'icône sur le wiki (utilisable directement dans un embed Discord), null si aucune
    image: string | null;
}

export interface FoxholeData {
    WARDEN_VEHICLE: VehicleData[];
    WARDEN_TANK: VehicleData[];
    WARDEN_SHIP: VehicleData[];
    WARDEN_PLANE: VehicleData[];
    COLO_VEHICLE: VehicleData[];
    COLO_TANK: VehicleData[];
    COLO_PLANE: VehicleData[];
    COLO_SHIP: VehicleData[];
    // Véhicules "neutres", utilisables par les deux factions (reliques, logistique BMS, trains...)
    BOTH_VEHICLE: VehicleData[];
    BOTH_TANK: VehicleData[];
    BOTH_PLANE: VehicleData[];
    BOTH_SHIP: VehicleData[];
    // Bâtiments / structures (défenses, bases, usines, logistique...)
    WARDEN_STRUCTURE: StructureData[];
    COLO_STRUCTURE: StructureData[];
    BOTH_STRUCTURE: StructureData[];
    // Armes de mêlée (couteaux, baïonnettes...)
    WARDEN_MELEE: ArmeMeleeData[];
    COLO_MELEE: ArmeMeleeData[];
    BOTH_MELEE: ArmeMeleeData[];
    // Armes d'infanterie (fusils, mitrailleuses, lance-roquettes, mortiers portatifs...)
    WARDEN_INFANTERIE: ArmeInfanterieData[];
    COLO_INFANTERIE: ArmeInfanterieData[];
    BOTH_INFANTERIE: ArmeInfanterieData[];
    // Munitions (chargeurs, obus, roquettes...) et objets à usage unique (grenades, charges, mines...)
    WARDEN_MUNITION: MunitionData[];
    COLO_MUNITION: MunitionData[];
    BOTH_MUNITION: MunitionData[];
    // Tous les éléments du jeu (véhicules, bâtiments, objets) avec leur nom anglais et français
    ALL: TraductionData[];
    // Pourcentage de dégâts en moins par type de dégât, selon le type de blindage (clé = VehicleData.resistance)
    RESISTANCE_TABLE: Record<Resistance, Record<DamageType, number>>;
    fetchedAt: string;
}

// Faction du wiki Foxhole (valeur brute du champ "faction" de la table Cargo "vehicles")
export enum Faction {
    WARDEN = 'War',
    COLONIAL = 'Col',
    // Véhicule neutre, utilisable par les deux factions (relique, logistique BMS, train...)
    BOTH = 'Both',
}

// Catégorie du bot dans laquelle un véhicule est classé, d'après son "type" du wiki
export enum VehicleCategory {
    TANK = 'TANK',
    SHIP = 'SHIP',
    PLANE = 'PLANE',
    VEHICLE = 'VEHICLE',
}

// Type de blindage d'un véhicule (clé de RESISTANCE_TABLE)
export enum Resistance {
    VEHICULE_LEGER = 'Véhicule léger',
    BLINDAGE_T1 = 'Blindage T1',
    BLINDAGE_T2 = 'Blindage T2',
    COQUE_T1 = 'Coque T1',
    COQUE_T2 = 'Coque T2',
    COQUE_LOURDE_T1 = 'Coque lourde T1',
    BLINDAGE_AERONEF = 'Blindage aéronef',
    STRUCTURE_T1 = 'Structure T1',
    STRUCTURE_T2 = 'Structure T2',
    STRUCTURE_T2B = 'Structure T2B',
    STRUCTURE_T3 = 'Structure T3',
    STRUCTURE_T3B = 'Structure T3B',
    GARNISON_T1 = 'Maison de garnison T1',
    GARNISON_T2 = 'Maison de garnison T2',
    GARNISON_T3 = 'Maison de garnison T3',
    TRANCHEE = 'Tranchée',
    AUCUNE = 'Aucune',
    // Type de blindage du wiki non reconnu (ex: nouveau contenu pas encore mappé)
    INCONNUE = 'Inconnue',
}

// Type de dégât du jeu (clé des sous-tables de RESISTANCE_TABLE)
export enum DamageType {
    EXPLOSIF_ANTI_CHAR = 'Explosif anti-char',
    CINETIQUE_ANTI_CHAR = 'Cinétique anti-char',
    PERFORANT = 'Perforant',
    BOMBE_HAUT_EXPLOSIF = 'Bombe à haut-explosif',
    DEMOLITION = 'Démolition',
    EXPLOSIF = 'Explosif',
    EXTINCTEUR = 'Extincteur',
    FEU = 'Feu',
    FUSEE_ECLAIRANTE = 'Fusée éclairante',
    CINETIQUE_LOURD = 'Cinétique lourd',
    HAUT_EXPLOSIF = 'Haut-explosif',
    INCENDIAIRE = 'Incendiaire',
    HAUT_EXPLOSIF_INCENDIAIRE = 'Haut-explosif incendiaire',
    CINETIQUE_LEGER = 'Cinétique léger',
    MELEE = 'Mêlée',
    GAZ_TOXIQUE = 'Gaz toxique',
    ECLATS = 'Éclats',
    FUMEE = 'Fumée',
}

// "Basse vélocité" (tir en cloche/arc), "Normale" ou "Haute vélocité" (HV)
export enum Velocite {
    BASSE = 'Basse vélocité',
    NORMALE = 'Normale',
    HAUTE = 'Haute vélocité',
}

// Matériau de production utilisé pour construire un véhicule
export enum Materiau {
    MATERIAUX_BASIQUES = 'Matériaux Basiques',
    MATERIAUX_CONSTRUCTION = 'Matériaux de Construction',
    MATERIAUX_CONSTRUCTION_TRAITES = 'Matériaux de Construction Traités',
    MATERIAUX_CONSTRUCTION_ACIER = 'Matériaux de Construction en Acier',
    MATERIAUX_RAFFINES = 'Matériaux Raffinés',
    MATERIAUX_ASSEMBLAGE_1 = "Matériaux d'Assemblage I",
    MATERIAUX_ASSEMBLAGE_2 = "Matériaux d'Assemblage II",
    MATERIAUX_ASSEMBLAGE_3 = "Matériaux d'Assemblage III",
    MATERIAUX_ASSEMBLAGE_4 = "Matériaux d'Assemblage IV",
    ANCIENS_MATERIAUX = 'Anciens Matériaux',
    SEGMENTS_COQUE_NAVALE = 'Segments de Coque Navale',
    BLINDAGE_COQUE_NAVALE = 'Blindage de Coque Navale',
    TURBINE_NAVALE = 'Composants de Turbine Navale',
    MATERIAUX_ASSEMBLAGE_5 = "Matériaux d'Assemblage V",
    MATERIAUX_BETON = 'Matériaux en Béton',
    ALLIAGES_RARES = 'Alliages Rares',
    BOUCLIER_THERMIQUE = 'Bouclier Thermique',
    SUBSTANCES_INSTABLES = 'Substances Instables',
    GRAVIER = 'Gravier',
    POUTRE_METALLIQUE = 'Poutre Métallique',
    TUYAU = 'Tuyau',
    SAC_DE_SABLE = 'Sac de Sable',
    FIL_BARBELE = 'Fil Barbelé',
}

// Nature d'un élément de la liste ALL (table du wiki d'où il provient)
export enum CategorieElement {
    VEHICULE = 'Véhicule',
    BATIMENT = 'Bâtiment',
    OBJET = 'Objet',
}

// Catégorie du bot dans laquelle un bâtiment est classé, d'après son "type" du wiki
export enum StructureCategory {
    DEFENSE = 'DEFENSE',
    BASE = 'BASE',
    PRODUCTION = 'PRODUCTION',
    LOGISTIQUE = 'LOGISTIQUE',
}

// Type d'arme d'infanterie (valeur brute du champ "type" de la table Cargo "itemdata", traduite)
export enum TypeArme {
    PISTOLET = 'Pistolet',
    REVOLVER = 'Revolver',
    FUSIL = 'Fusil',
    FUSIL_LONG = 'Fusil long',
    FUSIL_LOURD = 'Fusil lourd',
    FUSIL_ASSAUT = "Fusil d'assaut",
    FUSIL_PRECISION = 'Fusil de précision',
    FUSIL_ANTI_CHAR = 'Fusil anti-char',
    FUSIL_ANTI_CHAR_MONTE = 'Fusil anti-char monté',
    PISTOLET_MITRAILLEUR = 'Pistolet-mitrailleur',
    FUSIL_A_POMPE = 'Fusil à pompe',
    MITRAILLEUSE_LEGERE = 'Mitrailleuse légère',
    MITRAILLEUSE = 'Mitrailleuse',
    MITRAILLEUSE_MONTEE = 'Mitrailleuse montée',
    CANON_APPUI_MONTE = "Canon d'appui monté",
    LANCE_ROQUETTES_ANTI_CHAR = 'Lance-roquettes anti-char',
    LANCE_ROQUETTES_ANTI_CHAR_MONTE = 'Lance-roquettes anti-char monté',
    LANCE_ROQUETTES = 'Lance-roquettes',
    LANCE_ROQUETTES_MONTE = 'Lance-roquettes monté',
    LANCE_GRENADES = 'Lance-grenades',
    LANCE_GRENADES_MONTE = 'Lance-grenades monté',
    MORTIER = 'Mortier',
    LANCE_FLAMMES = 'Lance-flammes',
    // Type du wiki non reconnu (ex: nouveau contenu pas encore mappé)
    INCONNU = 'Inconnu',
}

type CargoRow = Record<string, string>;

async function cargoQuery(params: Record<string, string | number>): Promise<CargoRow[]> {
    const url = new URL(API_URL);
    url.searchParams.set('action', 'cargoquery');
    url.searchParams.set('format', 'json');
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));

    // Le wiki limite le nombre de requêtes (HTTP 429) : on réessaie en attendant de plus en plus
    // longtemps (ou le délai indiqué par l'en-tête Retry-After).
    const MAX_TENTATIVES = 6;
    let res = await fetch(url.toString());
    for (let tentative = 1; res.status === 429 && tentative < MAX_TENTATIVES; tentative++) {
        const retryAfter = parseInt(res.headers.get('retry-after') ?? '', 10);
        const delaiMs = Number.isNaN(retryAfter) ? 1000 * 2 ** (tentative - 1) : retryAfter * 1000;
        await new Promise(resolve => setTimeout(resolve, delaiMs));
        res = await fetch(url.toString());
    }
    if (!res.ok) throw new Error(`Foxhole wiki API: HTTP ${res.status}`);

    const json = await res.json() as { cargoquery?: { title: CargoRow }[]; error?: unknown };
    if (!json.cargoquery) throw new Error(`Foxhole wiki API: réponse invalide (${JSON.stringify(json.error ?? json)})`);
    return json.cargoquery.map(r => r.title);
}

// Les tables Cargo sont paginées (500 lignes max par requête)
async function fetchAllCargo(tables: string, fields: string, extra: Record<string, string> = {}): Promise<CargoRow[]> {
    const limit = 500;
    let offset = 0;
    let all: CargoRow[] = [];
    while (true) {
        const rows = await cargoQuery({ tables, fields, limit, offset, ...extra });
        all = all.concat(rows);
        if (rows.length < limit) break;
        offset += limit;
    }
    return all;
}

export function slugify(name: string): string {
    return name
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[“”‘’]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
}

const ARMOUR_LABELS: Record<string, Resistance> = {
    None: Resistance.AUCUNE,
    LightVehicle: Resistance.VEHICULE_LEGER,
    Tier1Tank: Resistance.BLINDAGE_T1,
    Tier2Tank: Resistance.BLINDAGE_T2,
    Tier1Ship: Resistance.COQUE_T1,
    Tier2Ship: Resistance.COQUE_T2,
    Tier1LargeShip: Resistance.COQUE_LOURDE_T1,
    Tier1Aircraft: Resistance.BLINDAGE_AERONEF,
    Tier1Structure: Resistance.STRUCTURE_T1,
    Tier2Structure: Resistance.STRUCTURE_T2,
    Tier2BStructure: Resistance.STRUCTURE_T2B,
    Tier3Structure: Resistance.STRUCTURE_T3,
    Tier3BStructure: Resistance.STRUCTURE_T3B,
    Tier1GarrisonHouse: Resistance.GARNISON_T1,
    Tier2GarrisonHouse: Resistance.GARNISON_T2,
    Tier3GarrisonHouse: Resistance.GARNISON_T3,
    Trench: Resistance.TRANCHEE,
};

const DAMAGE_TYPE_FR: Record<string, DamageType> = {
    'Anti-Tank Explosive': DamageType.EXPLOSIF_ANTI_CHAR,
    'Anti-Tank Kinetic': DamageType.CINETIQUE_ANTI_CHAR,
    'Armour Piercing': DamageType.PERFORANT,
    'Bomb High Explosive': DamageType.BOMBE_HAUT_EXPLOSIF,
    'Demolition': DamageType.DEMOLITION,
    'Explosive': DamageType.EXPLOSIF,
    'Extinguishing': DamageType.EXTINCTEUR,
    'Fire': DamageType.FEU,
    'Flare': DamageType.FUSEE_ECLAIRANTE,
    'Heavy Kinetic': DamageType.CINETIQUE_LOURD,
    'High Explosive': DamageType.HAUT_EXPLOSIF,
    'Incendiary': DamageType.INCENDIAIRE,
    'Incendiary High Explosive': DamageType.HAUT_EXPLOSIF_INCENDIAIRE,
    'Light Kinetic': DamageType.CINETIQUE_LEGER,
    'Melee': DamageType.MELEE,
    'Poisonous Gas': DamageType.GAZ_TOXIQUE,
    'Shrapnel': DamageType.ECLATS,
    'Smoke': DamageType.FUMEE,
};

// Colonne de la table "damagetypes" -> clé RESISTANCE_TABLE (= valeur de VehicleData.resistance)
const TIER_COLUMNS: [string, Resistance][] = [
    ['LightVehicle', Resistance.VEHICULE_LEGER],
    ['Tier1Tank', Resistance.BLINDAGE_T1],
    ['Tier2Tank', Resistance.BLINDAGE_T2],
    ['Tier1Ship', Resistance.COQUE_T1],
    ['Tier2Ship', Resistance.COQUE_T2],
    ['Tier1LargeShip', Resistance.COQUE_LOURDE_T1],
    ['Tier1Aircraft', Resistance.BLINDAGE_AERONEF],
    ['Tier1Structure', Resistance.STRUCTURE_T1],
    ['Tier2Structure', Resistance.STRUCTURE_T2],
    ['Tier2BStructure', Resistance.STRUCTURE_T2B],
    ['Tier3Structure', Resistance.STRUCTURE_T3],
    ['Tier3BStructure', Resistance.STRUCTURE_T3B],
    ['Tier1GarrisonHouse', Resistance.GARNISON_T1],
    ['Tier2GarrisonHouse', Resistance.GARNISON_T2],
    ['Tier3GarrisonHouse', Resistance.GARNISON_T3],
    ['Trench', Resistance.TRANCHEE],
];

const MATERIAU_FR: Record<string, Materiau> = {
    'Basic Materials': Materiau.MATERIAUX_BASIQUES,
    'Construction Materials': Materiau.MATERIAUX_CONSTRUCTION,
    'Processed Construction Materials': Materiau.MATERIAUX_CONSTRUCTION_TRAITES,
    'Steel Construction Materials': Materiau.MATERIAUX_CONSTRUCTION_ACIER,
    'Refined Materials': Materiau.MATERIAUX_RAFFINES,
    'Assembly Materials I': Materiau.MATERIAUX_ASSEMBLAGE_1,
    'Assembly Materials II': Materiau.MATERIAUX_ASSEMBLAGE_2,
    'Assembly Materials III': Materiau.MATERIAUX_ASSEMBLAGE_3,
    'Assembly Materials IV': Materiau.MATERIAUX_ASSEMBLAGE_4,
    'Relic Materials': Materiau.ANCIENS_MATERIAUX,
    'Naval Hull Segments': Materiau.SEGMENTS_COQUE_NAVALE,
    'Naval Shell Plating': Materiau.BLINDAGE_COQUE_NAVALE,
    'Naval Turbine Components': Materiau.TURBINE_NAVALE,
    'Assembly Materials V': Materiau.MATERIAUX_ASSEMBLAGE_5,
    'Concrete Materials': Materiau.MATERIAUX_BETON,
    'Rare Alloys': Materiau.ALLIAGES_RARES,
    'Thermal Shielding': Materiau.BOUCLIER_THERMIQUE,
    'Unstable Substances': Materiau.SUBSTANCES_INSTABLES,
    'Gravel': Materiau.GRAVIER,
    'Metal Beam': Materiau.POUTRE_METALLIQUE,
    'Pipe': Materiau.TUYAU,
    'Sandbag': Materiau.SAC_DE_SABLE,
    'Barbed Wire': Materiau.FIL_BARBELE,
};

const COUT_INPUT_SLOTS = ['1', '2', '3', '4', '5', '6'];

const TYPE_ARME_FR: Record<string, TypeArme> = {
    'Pistol': TypeArme.PISTOLET,
    'Revolver': TypeArme.REVOLVER,
    'Rifle': TypeArme.FUSIL,
    'Long Rifle': TypeArme.FUSIL_LONG,
    'Heavy Rifle': TypeArme.FUSIL_LOURD,
    'Assault Rifle': TypeArme.FUSIL_ASSAUT,
    'Sniper Rifle': TypeArme.FUSIL_PRECISION,
    'Anti-Tank Rifle': TypeArme.FUSIL_ANTI_CHAR,
    'Mounted Anti-Tank Rifle': TypeArme.FUSIL_ANTI_CHAR_MONTE,
    'Submachine Gun': TypeArme.PISTOLET_MITRAILLEUR,
    'Shotgun': TypeArme.FUSIL_A_POMPE,
    'Light Machine Gun': TypeArme.MITRAILLEUSE_LEGERE,
    'Machine Gun': TypeArme.MITRAILLEUSE,
    'Mounted Machinegun': TypeArme.MITRAILLEUSE_MONTEE,
    'Mounted Infantry Support Gun': TypeArme.CANON_APPUI_MONTE,
    'Anti-Tank RPG': TypeArme.LANCE_ROQUETTES_ANTI_CHAR,
    'Mounted Anti-Tank RPG': TypeArme.LANCE_ROQUETTES_ANTI_CHAR_MONTE,
    'RPG Launcher': TypeArme.LANCE_ROQUETTES,
    'Mounted RPG Launcher': TypeArme.LANCE_ROQUETTES_MONTE,
    'Grenade Launcher': TypeArme.LANCE_GRENADES,
    'Mounted Grenade Launcher': TypeArme.LANCE_GRENADES_MONTE,
    'Mortar': TypeArme.MORTIER,
    'Flamethrower': TypeArme.LANCE_FLAMMES,
};

const WEAPON_SLOTS = ['A1', 'A2', 'A3', 'A4'];
const AMMO_SUFFIXES = ['', '2', '3', '4', '5'];
const ITEM_AMMO_SUFFIXES = ['', '2', '3', '4'];

// Classe un véhicule du wiki (champ "type") dans une des 4 catégories du bot, d'après des
// mots-clés observés sur l'ensemble des types du jeu (chars/tankettes/mechs, avions/gunships,
// navires/sous-marins, le reste tombant dans la catégorie "véhicule" générique).
export function classifyVehicleCategory(type: string): VehicleCategory {
    const t = type.toLowerCase();
    if (t.includes('tank') || t === 'mech') return VehicleCategory.TANK;
    if (t.includes('aircraft') || t === 'gunship') return VehicleCategory.PLANE;
    if (t.includes('boat') || t.includes('ship') || t.includes('submarine') || t.includes('frigate') || t.includes('destroyer') || t.includes('battleship') || t.includes('carrier')) return VehicleCategory.SHIP;
    return VehicleCategory.VEHICLE;
}

// "Basse vélocité" (tir en cloche, portée min-max ou déploiement nécessaire), "Haute vélocité"
// (variante HV officielle du jeu) ou "Normale" (tir direct standard)
export function classifyVelocity(row: CargoRow | undefined): Velocite {
    if (!row) return Velocite.NORMALE;
    const rangeMax = row.RangeMax || '';
    const deploymentNeeded = row.DeploymentNeeded;
    const velocityMod = row.VelocityMod;
    const isArc = rangeMax.includes('-') || deploymentNeeded === '1' || deploymentNeeded === 'true' || deploymentNeeded === 'Yes';
    if (isArc) return Velocite.BASSE;
    if (velocityMod && parseFloat(velocityMod) > 0) return Velocite.HAUTE;
    return Velocite.NORMALE;
}

// Construit la liste des matériaux nécessaires à partir d'une ligne de la table "Production"
// (champs InputItem1..6 / InputItem1Amount..6Amount)
export function buildCout(row: CargoRow): CoutMateriau[] {
    const cout: CoutMateriau[] = [];
    for (const n of COUT_INPUT_SLOTS) {
        const item = row[`InputItem${n}`];
        const amount = row[`InputItem${n}Amount`];
        if (!item || !amount) continue;
        const materiau = MATERIAU_FR[item];
        if (!materiau) continue; // matériau inconnu du wiki (pas encore mappé)
        cout.push({ materiau, quantite: parseInt(amount, 10) });
    }
    return cout;
}

// Classe un bâtiment du wiki (champ "type") dans une des 4 catégories du bot.
export function classifyStructureCategory(type: string): StructureCategory {
    const t = type.toLowerCase();
    if (t.includes('defense') || t.includes('charge')) return StructureCategory.DEFENSE;
    if (t.includes('base') || t.includes('spawn')) return StructureCategory.BASE;
    if (t.includes('production') || t.includes('harvester')) return StructureCategory.PRODUCTION;
    return StructureCategory.LOGISTIQUE;
}

// Coût d'un bâtiment construit au marteau (champs "build material" / "build amount" de la
// table "structures"). Un bâtiment sans matériau (ex: tranchée T1 creusée à la pelle) renvoie [].
export function buildStructureCout(row: CargoRow): CoutMateriau[] {
    const materiau = MATERIAU_FR[row['build material']];
    const quantite = parseInt(row['build amount'], 10);
    if (!materiau || !quantite) return [];
    return [{ materiau, quantite }];
}

// Traduit le type brut du wiki (champ "type" de la table "itemdata") en TypeArme, avec un
// repli sur TypeArme.INCONNU pour un type du wiki pas encore mappé.
export function classifyTypeArme(type: string): TypeArme {
    return TYPE_ARME_FR[type] ?? TypeArme.INCONNU;
}

// Types d'objet du wiki qui sont des munitions tirées par une arme ou un véhicule
const AMMO_ITEM_TYPES = new Set([
    'Magazine', 'Shell', 'Artillery Ammo', 'Propelled Explosive', 'Bomb',
    'Flamethrower Ammo', 'Depth Charge', 'Torpedo',
]);

// Indique si une ligne de "itemdata" est une munition, et si oui si elle s'utilise seule.
// - Munition classique (chargeur, obus, roquette...) : utilisable seule = false
// - Objet lancé (grenade, fumigène) : utilisable seul = true
// - Objet qui inflige lui-même des dégâts sans référencer de munition (charge, mine,
//   lance-roquette jetable) : utilisable seul = true. Les armes de mêlée sont exclues.
// Renvoie null si l'objet n'est pas une munition (arme, uniforme, matériau...).
export function classifyMunition(row: CargoRow): { utilisableSeul: boolean } | null {
    if (AMMO_ITEM_TYPES.has(row.type)) return { utilisableSeul: false };
    if (row.ItemProfileType === 'Throwable') return { utilisableSeul: true };
    if (row.damage && !row.ammo && row['damage type'] !== 'Melee') return { utilisableSeul: true };
    return null;
}

// Filtre de la table "Localization" (≈ 7000 textes) pour limiter le nombre de pages demandées
// (le wiki renvoie HTTP 429 au-delà d'un certain nombre de requêtes) : seulement les textes
// traduits, et pas les phrases longues (descriptions, 6 espaces ou plus) qui ne sont jamais des noms.
const LOCALIZATION_WHERE = 'fr<>"" AND en NOT LIKE "% % % % % % %"';

// Normalise un texte pour comparer un nom du wiki à un texte du jeu (guillemets typographiques,
// espaces multiples, casse)
const normalizeForLookup = (s: string): string =>
    s.replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();

// URL directe d'un fichier du wiki : wiki.gg sert les fichiers à plat sous /images/, avec les
// espaces remplacés par des "_" (ex: "Light Artillery Ammo.png" -> /images/Light_Artillery_Ammo.png)
export function imageUrl(fichier: string | undefined): string | null {
    const nom = fichier?.trim();
    if (!nom) return null;
    return `${IMAGES_URL}${encodeURIComponent(nom.replace(/ /g, '_'))}`;
}

// Construit la liste ALL : chaque élément (nom anglais du wiki) avec sa traduction française,
// cherchée dans la table "Localization" (colonnes en / fr). Sans traduction, fr = en.
// Les objets retirés du jeu ("Unavailable") et les doublons sont ignorés.
export function buildAll(localizationRows: { en?: string; fr?: string }[], sources: [CategorieElement, CargoRow[]][]): TraductionData[] {
    const frByEn = new Map<string, string>();
    for (const row of localizationRows) {
        if (!row.en || !row.fr) continue;
        const key = normalizeForLookup(row.en);
        if (!frByEn.has(key)) frByEn.set(key, row.fr);
    }

    const SUFFIXES_FR: Record<string, string> = { Small: 'Petit', Medium: 'Moyen', Large: 'Grand' };
    const traduireSuffixe = (s: string): string =>
        s.replace(/^Tier (\d+)$/, 'Niveau $1').replace(/^(Small|Medium|Large)$/, m => SUFFIXES_FR[m]);

    // Le wiki ajoute parfois au nom du jeu une précision ("Bunker Base (Tier 2)",
    // "Garrisoned House - Large (Tier 1)") : sans traduction exacte, on traduit le nom de base
    // puis on recolle la précision (traduite si connue).
    const traduire = (en: string): string | undefined => {
        const exact = frByEn.get(normalizeForLookup(en));
        if (exact) return exact;
        const parenthese = /^(.+?) \(([^()]+)\)$/.exec(en);
        if (parenthese) {
            const base = traduire(parenthese[1]);
            if (base) return `${base} (${traduireSuffixe(parenthese[2])})`;
        }
        const tiret = /^(.+?) - ([^-]+)$/.exec(en);
        if (tiret) {
            const base = traduire(tiret[1]);
            if (base) return `${base} - ${traduireSuffixe(tiret[2])}`;
        }
        return undefined;
    };

    const all: TraductionData[] = [];
    const seen = new Set<string>();
    for (const [categorie, rows] of sources) {
        for (const row of rows) {
            const en = row.name?.trim();
            if (!en || row.status === 'Unavailable' || seen.has(en)) continue;
            seen.add(en);
            all.push({ en, fr: traduire(en) ?? en, categorie, image: imageUrl(row.imageOverride || row.image) });
        }
    }
    return all.sort((a, b) => a.en.localeCompare(b.en));
}

async function fetchFoxholeData(): Promise<FoxholeData> {
    const vehicleFields = [
        'name', 'faction', 'type', 'vehicle_hp', 'armour_type', 'armour_hp', 'image', 'imageOverride',
        ...WEAPON_SLOTS.flatMap(slot => [
            `${slot}_ArmamentName`,
            ...AMMO_SUFFIXES.map(n => `${slot}_AmmoName${n}`),
        ]),
    ].join(',');

    const costFields = ['Output', ...COUT_INPUT_SLOTS.flatMap(n => [`InputItem${n}`, `InputItem${n}Amount`])].join(',');

    const structureFields = 'name,faction,type,status,structure_hp,structure_hp_entrenched,armour_type,build_material,build_amount,image,imageOverride';

    const [vehicleRows, armamentRows, damageRows, costRows, structureRows, structureCostRows, meleeRows, itemCostRows, infanterieRows, munitionRows, localizationRows] = await Promise.all([
        fetchAllCargo('vehicles', vehicleFields),
        fetchAllCargo('armament2', 'parent_name,ArmamentName,RangeMax,VelocityMod,DeploymentNeeded'),
        fetchAllCargo('damagetypes', ['name', ...TIER_COLUMNS.map(([col]) => col)].join(',')),
        fetchAllCargo('Production', costFields, { where: 'OutputType="vehicle"' }),
        fetchAllCargo('structures', structureFields),
        fetchAllCargo('Production', costFields, { where: 'OutputType="structure"' }),
        fetchAllCargo('itemdata', 'name,type,faction,damage', { where: 'damage_type="Melee" AND type!=""' }),
        fetchAllCargo('Production', costFields, { where: 'OutputType="item"' }),
        fetchAllCargo('itemdata', ['name', 'type', 'faction', ...ITEM_AMMO_SUFFIXES.map(n => `ammo${n}`)].join(','), { where: 'ItemProfileType="HandheldWeapon" AND (ItemCategory="SmallArms" OR ItemCategory="HeavyArms")' }),
        fetchAllCargo('itemdata', 'name,type,ItemProfileType,faction,damage,damage_type,ammo,status,image,imageOverride'),
        // Textes du jeu en anglais / français (sans les textes non traduits, inutiles ici).
        // Facultatif : en cas d'échec, on garde les traductions du dernier cache (voir plus bas).
        fetchAllCargo('Localization', 'en,fr', { where: LOCALIZATION_WHERE }).catch(error => {
            console.error('⚠️ Traductions françaises indisponibles (table Localization) :', error);
            return null;
        }),
    ]);

    const velocityByKey = new Map<string, CargoRow>();
    for (const row of armamentRows) {
        const key = `${row['parent name']}|${row.ArmamentName}`;
        if (!velocityByKey.has(key)) velocityByKey.set(key, row);
    }

    // Certains véhicules ont plusieurs recettes identiques (ex: constructibles au Garage ET à la
    // Base Mère) : on ne garde que la première rencontrée.
    const costByVehicle = new Map<string, CoutMateriau[]>();
    for (const row of costRows) {
        if (costByVehicle.has(row.Output)) continue;
        const cout = buildCout(row);
        if (cout.length) costByVehicle.set(row.Output, cout);
    }

    const resistanceTable = {} as Record<Resistance, Record<DamageType, number>>;
    for (const [col, resistance] of TIER_COLUMNS) {
        const byDamageType = {} as Record<DamageType, number>;
        for (const row of damageRows) {
            const damageType = DAMAGE_TYPE_FR[row.name];
            if (!damageType) continue; // type de dégât inconnu du wiki (pas encore mappé)
            const raw = row[col];
            byDamageType[damageType] = raw !== '' && raw != null ? Math.round(parseFloat(raw) * 100) : 0;
        }
        resistanceTable[resistance] = byDamageType;
    }

    const categories: Record<string, VehicleData[]> = {
        WARDEN_VEHICLE: [], WARDEN_TANK: [], WARDEN_SHIP: [], WARDEN_PLANE: [],
        COLO_VEHICLE: [], COLO_TANK: [], COLO_PLANE: [], COLO_SHIP: [],
        BOTH_VEHICLE: [], BOTH_TANK: [], BOTH_PLANE: [], BOTH_SHIP: [],
    };
    const usedSlugs = new Set<string>();

    const FACTION_PREFIX: Record<Faction, string> = {
        [Faction.WARDEN]: 'WARDEN',
        [Faction.COLONIAL]: 'COLO',
        [Faction.BOTH]: 'BOTH',
    };

    for (const v of vehicleRows) {
        const faction = v.faction;
        if (faction !== Faction.WARDEN && faction !== Faction.COLONIAL && faction !== Faction.BOTH) continue; // faction inconnue du wiki
        if (!v['vehicle hp']) continue; // exclut les entrées sans donnée (contenu non publié)

        const category = classifyVehicleCategory(v.type || '');
        const arrKey = `${FACTION_PREFIX[faction]}_${category}`;

        let slug = slugify(v.name);
        if (usedSlugs.has(slug)) slug = `${slug}_${faction.toLowerCase()}`;
        usedSlugs.add(slug);

        const armement: Armement[] = [];
        for (const slot of WEAPON_SLOTS) {
            const arme = v[`${slot} ArmamentName`];
            if (!arme) continue;
            const munitions: string[] = [];
            for (const n of AMMO_SUFFIXES) {
                const ammo = v[`${slot} AmmoName${n}`];
                if (ammo && !munitions.includes(ammo)) munitions.push(ammo);
            }
            armement.push({ arme, munitions, velocite: classifyVelocity(velocityByKey.get(`${v.name}|${arme}`)) });
        }

        categories[arrKey].push({
            name: slug,
            label: v.name,
            pv: v['vehicle hp'] ? parseInt(v['vehicle hp'], 10) : null,
            resistance: v['armour type'] ? (ARMOUR_LABELS[v['armour type']] ?? Resistance.INCONNUE) : null,
            blindage: v['armour hp'] ? parseInt(v['armour hp'], 10) : null,
            armement: armement.length ? armement : null,
            cout: costByVehicle.get(v.name) ?? null,
        });
    }

    // Structures transportables (canons, conteneurs, pièces...) : coût issu de la table "Production"
    const costByStructure = new Map<string, CoutMateriau[]>();
    for (const row of structureCostRows) {
        if (costByStructure.has(row.Output)) continue;
        const cout = buildCout(row);
        if (cout.length) costByStructure.set(row.Output, cout);
    }

    const structures: Record<Faction, StructureData[]> = {
        [Faction.WARDEN]: [], [Faction.COLONIAL]: [], [Faction.BOTH]: [],
    };

    // Les slugs sont partagés avec les véhicules : ils cohabitent dans les mêmes listes d'actions.
    for (const s of structureRows) {
        const faction = s.faction;
        if (faction !== Faction.WARDEN && faction !== Faction.COLONIAL && faction !== Faction.BOTH) continue;
        if (s.status === 'Unavailable') continue; // structure retirée du jeu
        if (!s['structure hp']) continue; // exclut les entrées sans donnée (champs de ressources...)

        let slug = slugify(s.name);
        if (usedSlugs.has(slug)) slug = `${slug}_structure`;
        usedSlugs.add(slug);

        const cout = costByStructure.get(s.name) ?? buildStructureCout(s);

        structures[faction].push({
            name: slug,
            label: s.name,
            categorie: classifyStructureCategory(s.type || ''),
            pv: parseInt(s['structure hp'], 10),
            pvRetranche: s['structure hp entrenched'] ? parseInt(s['structure hp entrenched'], 10) : null,
            resistance: s['armour type'] ? (ARMOUR_LABELS[s['armour type']] ?? Resistance.INCONNUE) : null,
            cout: cout.length ? cout : null,
        });
    }

    // Armes de mêlée (couteaux, baïonnettes...) et armes d'infanterie : coût issu de la table "Production"
    const costByItem = new Map<string, CoutMateriau[]>();
    for (const row of itemCostRows) {
        if (costByItem.has(row.Output)) continue;
        const cout = buildCout(row);
        if (cout.length) costByItem.set(row.Output, cout);
    }

    const melee: Record<Faction, ArmeMeleeData[]> = {
        [Faction.WARDEN]: [], [Faction.COLONIAL]: [], [Faction.BOTH]: [],
    };

    for (const m of meleeRows) {
        const faction = m.faction;
        if (faction !== Faction.WARDEN && faction !== Faction.COLONIAL && faction !== Faction.BOTH) continue;

        let slug = slugify(m.name);
        if (usedSlugs.has(slug)) slug = `${slug}_melee`;
        usedSlugs.add(slug);

        melee[faction].push({
            name: slug,
            label: m.name,
            degat: m.damage ? parseInt(m.damage, 10) : null,
            cout: costByItem.get(m.name) ?? null,
        });
    }

    const infanterie: Record<Faction, ArmeInfanterieData[]> = {
        [Faction.WARDEN]: [], [Faction.COLONIAL]: [], [Faction.BOTH]: [],
    };

    for (const i of infanterieRows) {
        const faction = i.faction;
        if (faction !== Faction.WARDEN && faction !== Faction.COLONIAL && faction !== Faction.BOTH) continue;

        let slug = slugify(i.name);
        if (usedSlugs.has(slug)) slug = `${slug}_infanterie`;
        usedSlugs.add(slug);

        const munitions: string[] = [];
        for (const n of ITEM_AMMO_SUFFIXES) {
            const ammo = i[`ammo${n}`];
            if (ammo && !munitions.includes(ammo)) munitions.push(ammo);
        }

        infanterie[faction].push({
            name: slug,
            label: i.name,
            type: classifyTypeArme(i.type || ''),
            munitions,
            cout: costByItem.get(i.name) ?? null,
        });
    }

    const munitionsParFaction: Record<Faction, MunitionData[]> = {
        [Faction.WARDEN]: [], [Faction.COLONIAL]: [], [Faction.BOTH]: [],
    };

    for (const item of munitionRows) {
        if (item.status === 'Unavailable') continue; // objet retiré du jeu
        const classification = classifyMunition(item);
        if (!classification) continue;
        // Faction vide sur le wiki (ex: munitions communes) => utilisable par les deux factions
        const faction = item.faction === Faction.WARDEN || item.faction === Faction.COLONIAL ? item.faction : Faction.BOTH;

        let slug = slugify(item.name);
        if (usedSlugs.has(slug)) slug = `${slug}_munition`;
        usedSlugs.add(slug);

        const degat = parseInt(item.damage, 10);

        munitionsParFaction[faction].push({
            name: slug,
            label: item.name,
            degat: Number.isNaN(degat) ? null : degat,
            typeDegat: DAMAGE_TYPE_FR[item['damage type']] ?? null,
            utilisableSeul: classification.utilisableSeul,
            cout: costByItem.get(item.name) ?? null,
        });
    }

    return {
        WARDEN_VEHICLE: categories.WARDEN_VEHICLE,
        WARDEN_TANK: categories.WARDEN_TANK,
        WARDEN_SHIP: categories.WARDEN_SHIP,
        WARDEN_PLANE: categories.WARDEN_PLANE,
        COLO_VEHICLE: categories.COLO_VEHICLE,
        COLO_TANK: categories.COLO_TANK,
        COLO_PLANE: categories.COLO_PLANE,
        COLO_SHIP: categories.COLO_SHIP,
        BOTH_VEHICLE: categories.BOTH_VEHICLE,
        BOTH_TANK: categories.BOTH_TANK,
        BOTH_PLANE: categories.BOTH_PLANE,
        BOTH_SHIP: categories.BOTH_SHIP,
        WARDEN_STRUCTURE: structures[Faction.WARDEN],
        COLO_STRUCTURE: structures[Faction.COLONIAL],
        BOTH_STRUCTURE: structures[Faction.BOTH],
        WARDEN_MELEE: melee[Faction.WARDEN],
        COLO_MELEE: melee[Faction.COLONIAL],
        BOTH_MELEE: melee[Faction.BOTH],
        WARDEN_INFANTERIE: infanterie[Faction.WARDEN],
        COLO_INFANTERIE: infanterie[Faction.COLONIAL],
        BOTH_INFANTERIE: infanterie[Faction.BOTH],
        WARDEN_MUNITION: munitionsParFaction[Faction.WARDEN],
        COLO_MUNITION: munitionsParFaction[Faction.COLONIAL],
        BOTH_MUNITION: munitionsParFaction[Faction.BOTH],
        ALL: buildAll(localizationRows ?? readCache()?.ALL ?? [], [
            [CategorieElement.VEHICULE, vehicleRows],
            [CategorieElement.BATIMENT, structureRows],
            [CategorieElement.OBJET, munitionRows], // = toute la table itemdata
        ]),
        RESISTANCE_TABLE: resistanceTable,
        fetchedAt: new Date().toISOString(),
    };
}

function readCache(): FoxholeData | null {
    try {
        return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')) as FoxholeData;
    } catch {
        return null;
    }
}

function writeCache(data: FoxholeData): void {
    try {
        fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
        fs.writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2), 'utf8');
        fs.writeFileSync("foxholeData.json", JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
        console.error("⚠️ Impossible d'écrire le cache des véhicules Foxhole :", error);
    }
}

// Récupère les véhicules/stats/résistances depuis l'API du wiki Foxhole.
// En cas d'échec (API injoignable), retombe sur le dernier cache écrit sur disque.
async function fetchAndLoadFoxholeData(): Promise<FoxholeData> {
    try {
        throw new Error('Test dev.');

        const data = await fetchFoxholeData();
        writeCache(data);
        console.log(`✅ Données véhicules Foxhole récupérées depuis l'API du wiki (${data.fetchedAt})`);
        return data;
    } catch (error) {
        console.error('⚠️ Échec de récupération depuis le wiki Foxhole, utilisation du cache local :', error);
        const cached = readCache();
        if (cached) {
            console.log(`ℹ️ Utilisation du cache local (récupéré le ${cached.fetchedAt})`);
            return cached;
        }
        throw new Error('Aucune donnée véhicule disponible (API injoignable et aucun cache local).');
    }
}

// Singleton : les données ne sont chargées (API ou, à défaut, cache disque) qu'une seule fois par
// processus. Les appels suivants renvoient immédiatement l'instance déjà chargée.
let foxholeDataInstance: FoxholeData | null = null;
let foxholeDataLoading: Promise<FoxholeData> | null = null;

export async function loadFoxholeData(): Promise<FoxholeData> {
    if (foxholeDataInstance) return foxholeDataInstance;
    if (!foxholeDataLoading) {
        foxholeDataLoading = fetchAndLoadFoxholeData()
            .then(data => {
                foxholeDataInstance = data;
                return data;
            })
            .finally(() => {
                foxholeDataLoading = null;
            });
    }
    return foxholeDataLoading;
}

// Réservé aux tests : force un rechargement au prochain appel de loadFoxholeData().
export function resetFoxholeDataCacheForTests(): void {
    foxholeDataInstance = null;
    foxholeDataLoading = null;
}
