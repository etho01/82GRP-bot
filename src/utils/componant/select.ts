import { StringSelectMenuBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType, ChatInputCommandInteraction, InteractionCallbackResponse, CacheType } from 'discord.js';
import crypto from 'node:crypto';

export type StringSelectOption = {
    label: string;
    value: string;
};

// Discord limite les menus de selection a 25 options : on pagine donc les
// listes plus longues et on ajoute des boutons precedent/suivant.
const MAX_OPTIONS_PER_PAGE = 25;

const buildSelectRows = (values: StringSelectOption[], placeholder: string, customId: string, page: number) => {
    const pageCount = Math.max(1, Math.ceil(values.length / MAX_OPTIONS_PER_PAGE));
    const safePage = Math.min(Math.max(page, 0), pageCount - 1);
    const start = safePage * MAX_OPTIONS_PER_PAGE;
    const pageValues = values.slice(start, start + MAX_OPTIONS_PER_PAGE);

    const select = new StringSelectMenuBuilder()
        .setCustomId(customId)
        .setPlaceholder(pageCount > 1 ? `${placeholder} (page ${safePage + 1}/${pageCount})` : placeholder)
        .addOptions(
            ...pageValues.map(({ label, value }) => ({ label, value }))
        );

    const rows: (ActionRowBuilder<StringSelectMenuBuilder> | ActionRowBuilder<ButtonBuilder>)[] = [
        new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(select)
    ];

    if (pageCount > 1)
    {
        const previous = new ButtonBuilder()
            .setCustomId(`${customId}:prev`)
            .setLabel('◀ Précédent')
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(safePage <= 0);

        const next = new ButtonBuilder()
            .setCustomId(`${customId}:next`)
            .setLabel('Suivant ▶')
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(safePage >= pageCount - 1);

        rows.push(new ActionRowBuilder<ButtonBuilder>().addComponents(previous, next));
    }

    return { rows, page: safePage };
}

const useStringSelect = (values: StringSelectOption[], placeholder: string, customId?: string) => {
    if (!customId)
    {
        customId = crypto.randomUUID();
    }

    return buildSelectRows(values, placeholder, customId, 0).rows;
}

const actionStringSelect = async (interaction: ChatInputCommandInteraction<CacheType>, response: InteractionCallbackResponse<boolean>, values: StringSelectOption[], placeholder: string, callback: (selectedValue: string) => void) => {
    const collectorFilter = (i: any) => i.user.id === interaction.user.id;

    const message = response.resource?.message;
    if (!message) {
        await interaction.editReply({
            content: 'Interaction response message is unavailable',
            components: [],
        });
        return;
    }

    let page = 0;

    try {
        while (true) {
            const confirmation = await message.awaitMessageComponent({
                filter: collectorFilter,
                time: 60_000
            });

            if (confirmation.componentType === ComponentType.Button)
            {
                page += confirmation.customId.endsWith(':next') ? 1 : -1;

                const baseCustomId = confirmation.customId.replace(/:(prev|next)$/, '');
                const { rows, page: safePage } = buildSelectRows(values, placeholder, baseCustomId, page);
                page = safePage;

                await confirmation.update({ components: rows });
                continue;
            }

            await confirmation.deferUpdate();

            const selectedValue = confirmation.values[0];
            callback(selectedValue);
            return;
        }
    } catch (error) {
        await interaction.editReply({
            content: 'Confirmation non reçue dans 1 minute, annulation',
            components: [],
        });
    }
}

export { useStringSelect, actionStringSelect };