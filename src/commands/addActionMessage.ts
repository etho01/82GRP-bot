import { ButtonStyle, CacheType, Interaction, ModalBuilder, SlashCommandBuilder } from 'discord.js';
import { Command } from '../types';
import { createLineBtn } from '../utils/componant/Button';
import { Action, ACTIONS_LIST } from '../utils/const';
import { StringSelectOption } from '../utils/componant/select';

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
    return actionParsedList;
}

const showModalAddAction = (interaction: Interaction<CacheType>, actionType : Action_Message_Type) => {

 //   await interaction.showModal(modal);
}

export { showModalAddAction };