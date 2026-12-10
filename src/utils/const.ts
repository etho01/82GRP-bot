import { loadFoxholeData, VehicleData, Resistance, DamageType } from './foxholeApi';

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

// Objet partagé : conservé tel quel (jamais réassigné) pour que les modules qui l'ont déjà
// importé voient la mise à jour de "subActions" faite par initConst().
const ACTIONS_LIST: Action = {
    description: 'Actions',
    name: '',
    label: '',
    subActions: [],
};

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
                        name: 'kill',
                        label: 'Éliminer',
                        description: 'Éliminer',
                        typeAction: typeAction.ACTION_KILL,
                        subActions: [...ALL_UNITS, ...STRUCTURE]
                    },
                    {
                        name: 'steel',
                        label: 'Voler',
                        description: 'Voler',
                        typeAction: typeAction.ACTION_STEEL,
                        subActions: [...ALL_UNITS]
                    },
                    {
                        name: 'build',
                        label: 'Construire',
                        description: 'Construire',
                        typeAction: typeAction.ACTION_BUILD,
                        subActions: [...FRONT_STRUCTURE]
                    }
                ]
            },
            {
                name: 'logi',
                label: 'Logistique',
                typeAction: typeAction.ACTION_BUILD,
                subActions: [
                    {
                        name: 'craft',
                        label: 'Fabriquer',
                        description: 'Fabriquer',
                        typeAction: typeAction.ACTION_BUILD,
                        subActions: [...COLO_PLANE, ...COLO_TANK, ...COLO_PLANE, ...COLO_SHIP, ...COLO_VEHICLE, ...BOTH_PLANE, ...BOTH_TANK, ...BOTH_PLANE, ...BOTH_SHIP, ...BOTH_VEHICLE]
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
                        name: 'build',
                        label: 'Construire',
                        description: 'Construire',
                        typeAction: typeAction.ACTION_BUILD,
                        subActions: [...BACK_STRUCTURE]
                    }
                ]
            }
        ]
    };

    ACTIONS_LIST.subActions = tree.subActions?.map(action => updateNameActionsList(action));
};

export { COMMANDS_DIR, ACTIONS_LIST };