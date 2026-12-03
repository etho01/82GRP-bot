
const COMMANDS_DIR = '../commands';

export type Action = {
    name: string;
    label: string;
    description?: string;
    subActions?: Action[];
};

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
                    'label' : 'Kill',
                    'description' : 'Kill',
                    'subActions' : [
                        {
                            "name" : "galager",
                            "label" : "galager",
                            "description" : "Galager",
                        }
                    ]
                }
            ]
        },
        {
            'name' : 'logi',
            'label' : 'Logistique'
        },
        {
            'name' : 'faci',
            'label' : 'Facility'
        }
    ]
}

const updateNameActionsList = (action: Action, parentName = '') => {
    action.name = parentName ? `${parentName}.${action.name}` : action.name;
    if (action.subActions) {
        action.subActions.forEach(sub => updateNameActionsList(sub, action.name));
    }
};

updateNameActionsList(ACTIONS_LIST);

export { COMMANDS_DIR, ACTIONS_LIST };