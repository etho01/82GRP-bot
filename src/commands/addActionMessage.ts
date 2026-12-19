import { ButtonStyle, CacheType, Interaction, SlashCommandBuilder } from 'discord.js';
import { Command } from '../types';
import { createLineBtn } from '../utils/componant/Button';

export enum Action_Message_Type  {
    ACTION_KILL,
    ACTION_STELL,
    ACTION_BUILD,
    ACTION_LOGI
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

const showModalAddAction = (interaction: Interaction<CacheType>, actionType : Action_Message_Type) => {

}

export { showModalAddAction };