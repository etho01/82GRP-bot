import { ButtonInteraction, ButtonStyle, SlashCommandBuilder } from 'discord.js';
import { Command } from '../types';
import { createLineBtn } from '../utils/componant/Button';
import { Action, ACTIONS_LIST } from '../utils/const';
import { actionStringSelect, StringSelectOption, useStringSelect } from '../utils/componant/select';

// Limite Discord pour le nom d'une option de select.
const MAX_LABEL_LENGTH = 100;

export enum Action_Message_Type  {
    ACTION_KILL = 'kill',
    ACTION_STELL = 'steel',
    ACTION_BUILD = 'build',
    ACTION_LOGI = 'logi'
};

export const command : Command = {
    data: new SlashCommandBuilder()
        .setName('add-action-message')
        .setDescription('Ecrit le message qui permet aux utilisateur d\'indiquer les actions'),
    async execute(interaction) {

        const line = createLineBtn([
            {
                "id" : 'global__kill',
                'label' : 'J\'ai tuer quelque chose',
                'style' : ButtonStyle.Primary
            },
            {
                "id" : "global__steel",
                "label" : "J'ai voler quelque chose",
                'style' : ButtonStyle.Primary
            },
            {
                "id" : "global__build",
                "label" : "J'ai construit quelque chose",
                'style' : ButtonStyle.Primary
            },
            {
                "id" : "global__logi",
                "label" : "J'ai fait de la logi",
                'style' : ButtonStyle.Primary
            },
            {
                "id" : "global__viewAction",
                "label" : "Voir mes actions",
                'style' : ButtonStyle.Primary
            }
        ])

        interaction.reply({
            content: "Rôle introuvable",
            components : [line]
        })
    }
}

const getActionsByType = (actionType : Action_Message_Type) : StringSelectOption[] => {
    let actionNotParsedList: Action[] = [];

    const searchActionList = (action: Action) => {
        if (!action.subActions) return;

        if (action.name.split('.').includes(actionType))
        {
            actionNotParsedList = actionNotParsedList.concat(action.subActions);
        }
        else
        {
            action.subActions.forEach((newAction) => searchActionList(newAction) )
        }
    }

    searchActionList(ACTIONS_LIST)

    const actionParsedList :StringSelectOption [] = [];

    const parseAction = (actionNotParsedList : Action[], subElement = '') => {
        actionNotParsedList.forEach(actionNotParsed => {
            if (actionNotParsed.subActions && actionNotParsed.subActions.length != 0)
            {
                let name = subElement + actionNotParsed.label + ' > ';
                parseAction(actionNotParsed.subActions, name)
            }
            else
            {
                let name = subElement + actionNotParsed.label;
                actionParsedList.push({
                    label: name,
                    value: actionNotParsed.name
                })
            }
        });
    }
    

    parseAction(actionNotParsedList);
    // Discord refuse deux options avec la meme valeur, or certaines listes contiennent des doublons.
    const uniqueActions = new Map(actionParsedList.map(option => [option.value, option]));
    return [...uniqueActions.values()].map(({ label, value }) => ({ label: label.slice(0, MAX_LABEL_LENGTH), value }));
}

// Repond au clic par un message visible du seul utilisateur : choix de l'element, puis de la quantite.
const showActionSelect = async (interaction: ButtonInteraction, actionType: Action_Message_Type): Promise<void> => {
    try {
        const options = getActionsByType(actionType);

        if (!options.length)
        {
            await interaction.reply({ content: 'Aucune action disponible', ephemeral: true });
            return;
        }

        const placeholder = 'Sélectionnez un élément';
        const response = await interaction.reply({
            content: placeholder,
            components: useStringSelect(options, placeholder),
            ephemeral: true,
            withResponse: true
        });

        await actionStringSelect(interaction, response, options, placeholder, async (value) => {
            const option = options.find(({ value: name }) => name === value);
            if (!option) return;

            try {
                
            } catch (error) {
                console.error('❌ Error showing quantity select:', error);
            }
        });
    } catch (error) {
        console.error('❌ Error showing action select:', error);
    }
}

export { getActionsByType, showActionSelect };
