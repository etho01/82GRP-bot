import { ButtonStyle, SlashCommandBuilder } from 'discord.js';
import { Command } from '../types';
import { createLineBtn } from '../utils/componant/Button';

export const command : Command = {
    data: new SlashCommandBuilder()
        .setName('add-action-message')
        .setDescription('Ecrit le message qui permet aux utilisateur d\'indiquer les actions'),
    async execute(interaction) {

        const line = createLineBtn([
            {
                "id" : 'gloal_addAction',
                'label' : 'Ajouter une action',
                'style' : ButtonStyle.Success
            }
        ])

        interaction.reply({
            content: "Rôle introuvable",
            components : [line]
        })
    }
}