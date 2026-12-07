import { SlashCommandBuilder } from 'discord.js';
import { Command } from '../types';
import { ROLE_USER } from '../utils/const';
import { prisma } from '../lib/db';

export const command : Command = {
    data: new SlashCommandBuilder()
        .setName('start-war')
        .setDescription('Démarre une guerre'),
    execute: async (interaction) => {
        if (!interaction.guild) {
            await interaction.reply({
                content: "Cette commande doit être utilisée dans un serveur.",
                ephemeral: true
            });
            return;
        }

        const role = interaction.guild.roles.cache.find(r => r.name === ROLE_USER);

        // Envoyer un message dans un channel avec le ping
        if (!interaction.channel || !('send' in interaction.channel)) {
            await interaction.reply({
                content: "Salon introuvable",
                ephemeral: true
            });
            return;
        }

        // Vérifier les permissions
        if (!role) {
            await interaction.reply({
                content: "Rôle introuvable",
                ephemeral: true
            });
            return;
        }

        const prismaClient = prisma();
        await prismaClient.userAction.deleteMany();

        await interaction.deferReply({ ephemeral: true });
        await interaction.deleteReply();
        await interaction.channel.send(`${role}, Une nouvelle guerre commence !`);
    }
};