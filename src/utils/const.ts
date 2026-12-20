import { Action_Message_Type } from '../commands/addActionMessage';
import { loadFoxholeData, VehicleData, StructureData, StructureCategory, ArmeMeleeData, ArmeInfanterieData, Resistance, DamageType } from './foxholeApi';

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

// Pourcentage de dégâts en moins (résistance) par type de dégât, selon le type de blindage du véhicule
// Source : wiki Foxhole (https://foxhole.wiki.gg/fr/) - clé = valeur du champ "resistance" d'un VehicleData
// Rempli par initConst() ; on garde la même référence d'objet pour que les imports existants restent à jour.
export const RESISTANCE_TABLE = {} as Record<Resistance, Record<DamageType, number>>;

export const getDamageResistance = (armorType: Resistance, damageType: DamageType): number => {
  return RESISTANCE_TABLE[armorType]?.[damageType] ?? 0;
};




const BACK_STRUCTURE: Element[] = [
  { name: "facility", label: "Bâtiment Usine" }
];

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

// Objet partagé : conservé tel quel (jamais réassigné) pour que les modules qui l'ont déjà
// importé voient la mise à jour de "subActions" faite par initConst().
const ACTIONS_LIST: Action = {
    description: 'Actions',
    name: '',
    label: '',
    subActions: [],
};

const STRUCTURE_CATEGORY_LABELS: Record<StructureCategory, string> = {
    [StructureCategory.DEFENSE]: 'Bâtiments - Défense',
    [StructureCategory.BASE]: 'Bâtiments - Base',
    [StructureCategory.PRODUCTION]: 'Bâtiments - Production',
    [StructureCategory.LOGISTIQUE]: 'Bâtiments - Logistique',
};

// Regroupe les bâtiments du wiki en un sous-menu par catégorie (sinon la liste serait trop longue).
// Les catégories vides ne sont pas ajoutées.
const groupStructures = (structures: StructureData[], categories: StructureCategory[]): Action[] =>
    categories
        .map(categorie => ({
            name: `bat_${categorie.toLowerCase()}`,
            label: STRUCTURE_CATEGORY_LABELS[categorie],
            description: STRUCTURE_CATEGORY_LABELS[categorie],
            subActions: structures.filter(s => s.categorie === categorie),
        }))
        .filter(group => group.subActions.length > 0);

const updateNameActionsList =(action: Action, parentName = ''): Action => {
    const updatedName = parentName ? `${parentName}.${action.name}` : action.name;

    return {
        ...action,
        name: updatedName,
        subActions: action.subActions
            ? action.subActions.map(sub => updateNameActionsList(sub, updatedName))
            : undefined
    };
};

// Construit la liste des véhicules (et leurs stats) à partir de l'API du wiki Foxhole, puis
// reconstruit l'arbre ACTIONS_LIST. À appeler une fois au démarrage du bot, avant d'enregistrer
// les commandes (addAction.ts lit ACTIONS_LIST dès son chargement).
export const initConst = async (): Promise<void> => {
    const data = await loadFoxholeData();

    Object.assign(RESISTANCE_TABLE, data.RESISTANCE_TABLE);

    const { WARDEN_VEHICLE, WARDEN_TANK, WARDEN_SHIP, WARDEN_PLANE, COLO_VEHICLE, COLO_TANK, COLO_PLANE, COLO_SHIP, BOTH_VEHICLE, BOTH_TANK, BOTH_SHIP, BOTH_PLANE } = data;

    const PLANE: VehicleData[] = [...WARDEN_PLANE, ...COLO_PLANE, ...BOTH_PLANE];
    const TANK: VehicleData[] = [...WARDEN_TANK, ...COLO_TANK, ...BOTH_TANK];
    const SHIP: VehicleData[] = [...WARDEN_SHIP, ...COLO_SHIP, ...BOTH_SHIP];
    const VEHICLE: VehicleData[] = [...WARDEN_VEHICLE, ...COLO_VEHICLE, ...BOTH_VEHICLE];
    const ALL_UNITS: VehicleData[] = [...PLANE, ...TANK, ...SHIP, ...VEHICLE];

    // "?? []" : un ancien cache disque (antérieur à l'ajout des bâtiments) n'a pas ces listes
    const WARDEN_STRUCTURE = data.WARDEN_STRUCTURE ?? [];
    const COLO_STRUCTURE = data.COLO_STRUCTURE ?? [];
    const BOTH_STRUCTURE = data.BOTH_STRUCTURE ?? [];
    const ALL_STRUCTURES: StructureData[] = [...WARDEN_STRUCTURE, ...COLO_STRUCTURE, ...BOTH_STRUCTURE];
    // Bâtiments constructibles par le régiment (Colonial + neutres), comme pour "Fabriquer"
    const OWN_STRUCTURES: StructureData[] = [...COLO_STRUCTURE, ...BOTH_STRUCTURE];
    const ALL_CATEGORIES = Object.values(StructureCategory);

    // "?? []" : un ancien cache disque (antérieur à l'ajout des armes de mêlée) n'a pas ces listes
    const WARDEN_MELEE = data.WARDEN_MELEE ?? [];
    const COLO_MELEE = data.COLO_MELEE ?? [];
    const BOTH_MELEE = data.BOTH_MELEE ?? [];
    const ALL_MELEE: ArmeMeleeData[] = [...WARDEN_MELEE, ...COLO_MELEE, ...BOTH_MELEE];
    // Armes de mêlée du régiment (Colonial + neutres), comme pour "Fabriquer"
    const OWN_MELEE: ArmeMeleeData[] = [...COLO_MELEE, ...BOTH_MELEE];

    // "?? []" : un ancien cache disque (antérieur à l'ajout des armes d'infanterie) n'a pas ces listes
    const WARDEN_INFANTERIE = data.WARDEN_INFANTERIE ?? [];
    const COLO_INFANTERIE = data.COLO_INFANTERIE ?? [];
    const BOTH_INFANTERIE = data.BOTH_INFANTERIE ?? [];
    const ALL_INFANTERIE: ArmeInfanterieData[] = [...WARDEN_INFANTERIE, ...COLO_INFANTERIE, ...BOTH_INFANTERIE];
    // Armes d'infanterie du régiment (Colonial + neutres), comme pour "Fabriquer"
    const OWN_INFANTERIE: ArmeInfanterieData[] = [...COLO_INFANTERIE, ...BOTH_INFANTERIE];

    const tree: Action = {
        description: 'Actions',
        name: '',
        label: '',
        subActions: [
            {
                name: 'front',
                label: 'Front',
                description: 'Front',
                subActions: [
                    {
                        name: Action_Message_Type.ACTION_KILL,
                        label: 'Éliminer',
                        description: 'Éliminer',
                        typeAction: typeAction.ACTION_KILL,
                        subActions: [...ALL_UNITS, ...groupStructures(ALL_STRUCTURES, ALL_CATEGORIES), ...ALL_MELEE, ...ALL_INFANTERIE]
                    },
                    {
                        name: Action_Message_Type.ACTION_STELL,
                        label: 'Voler',
                        description: 'Voler',
                        typeAction: typeAction.ACTION_STEEL,
                        subActions: [...ALL_UNITS]
                    },
                    {
                        name: Action_Message_Type.ACTION_BUILD,
                        label: 'Construire',
                        description: 'Construire',
                        typeAction: typeAction.ACTION_BUILD,
                        subActions: [...groupStructures(OWN_STRUCTURES, [StructureCategory.DEFENSE, StructureCategory.BASE])]
                    }
                ]
            },
            {
                name: Action_Message_Type.ACTION_LOGI,
                label: 'Logistique',
                typeAction: typeAction.ACTION_BUILD,
                subActions: [
                    {
                        name: 'craft',
                        label: 'Fabriquer',
                        description: 'Fabriquer',
                        typeAction: typeAction.ACTION_BUILD,
                        subActions: [...COLO_PLANE, ...COLO_TANK, ...COLO_PLANE, ...COLO_SHIP, ...COLO_VEHICLE, ...BOTH_PLANE, ...BOTH_TANK, ...BOTH_PLANE, ...BOTH_SHIP, ...BOTH_VEHICLE, ...OWN_MELEE, ...OWN_INFANTERIE]
                    },
                    {
                        name: 'mine',
                        label: 'Miner',
                        description: 'Miner',
                        typeAction: typeAction.ACTION_BUILD,
                        subActions: [...RESOURCE]
                    },
                    {
                        name: 'transport',
                        label: 'Transport',
                        description: 'Transport',
                        typeAction: typeAction.ACTION_BUILD,
                        subActions: [...TRANSPORT]
                    }
                ]
            },
            {
                name: 'faci',
                label: 'Facility',
                typeAction: typeAction.ACTION_BUILD,
                subActions: [
                    {
                        name: Action_Message_Type.ACTION_BUILD,
                        label: 'Construire',
                        description: 'Construire',
                        typeAction: typeAction.ACTION_BUILD,
                        subActions: [...groupStructures(OWN_STRUCTURES, [StructureCategory.PRODUCTION, StructureCategory.LOGISTIQUE])]
                    }
                ]
            }
        ]
    };

    ACTIONS_LIST.subActions = tree.subActions?.map(action => updateNameActionsList(action));
};

export { COMMANDS_DIR, ACTIONS_LIST };