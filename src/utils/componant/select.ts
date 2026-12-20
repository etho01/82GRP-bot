import { StringSelectMenuBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType, ChatInputCommandInteraction, InteractionCallbackResponse, CacheType, MessageComponentInteraction, ButtonInteraction, ModalBuilder, LabelBuilder, TextInputBuilder, TextInputStyle, DiscordjsErrorCodes } from 'discord.js';
import crypto from 'node:crypto';

export type StringSelectOption = {
    label: string;
    value: string;
};

export type SelectRow = ActionRowBuilder<StringSelectMenuBuilder> | ActionRowBuilder<ButtonBuilder>;

// Interactions auxquelles on peut repondre avec un select : commande slash ou clic sur un bouton.
export type SelectInteraction = ChatInputCommandInteraction<CacheType> | ButtonInteraction<CacheType>;

export type SelectCallback = (selectedValue: string) => void | Promise<void>;

type SelectPage = {
    rows: SelectRow[];
    page: number;
};

// Discord limite les menus de selection a 25 options : on pagine donc les
// listes plus longues et on ajoute des boutons precedent/suivant.
const MAX_OPTIONS_PER_PAGE = 25;

// En dessous de ce nombre d'options, le bouton de recherche n'apporte rien.
const MIN_OPTIONS_FOR_SEARCH = 10;

const SELECT_TIMEOUT = 60_000;
const SEARCH_TIMEOUT = 120_000;
const SEARCH_INPUT_ID = 'query';

// Ignore la casse et les accents ("batiment" trouve "Bâtiment").
const normalize = (text: string): string => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

// Chaque mot saisi doit etre present dans le nom, peu importe l'ordre.
const filterOptions = (values: StringSelectOption[], query: string): StringSelectOption[] => {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    return values.filter(({ label }) => {
        const name = normalize(label);
        return words.every(word => name.includes(word));
    });
}

const buildSelectRows = (values: StringSelectOption[], placeholder: string, customId: string, page: number, query: string = ''): SelectPage => {
    const filteredValues = filterOptions(values, query);
    const pageCount = Math.max(1, Math.ceil(filteredValues.length / MAX_OPTIONS_PER_PAGE));
    const safePage = Math.min(Math.max(page, 0), pageCount - 1);
    const start = safePage * MAX_OPTIONS_PER_PAGE;
    const pageValues = filteredValues.slice(start, start + MAX_OPTIONS_PER_PAGE);

    let fullPlaceholder = placeholder;
    if (query) fullPlaceholder += ` - « ${query} »`;
    if (pageCount > 1) fullPlaceholder += ` (page ${safePage + 1}/${pageCount})`;

    const select = new StringSelectMenuBuilder().setCustomId(customId);

    if (query && !pageValues.length)
    {
        // Discord refuse un menu sans option : on en met une factice et on le desactive.
        select
            .setPlaceholder(`Aucun résultat pour « ${query} »`)
            .addOptions({ label: 'Aucun résultat', value: 'none' })
            .setDisabled(true);
    }
    else
    {
        select
            .setPlaceholder(fullPlaceholder)
            .addOptions(
                ...pageValues.map(({ label, value }) => ({ label, value }))
            );
    }

    const rows: SelectRow[] = [
        new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(select)
    ];

    const buttons: ButtonBuilder[] = [];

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

        buttons.push(previous, next);
    }

    if (values.length > MIN_OPTIONS_FOR_SEARCH)
    {
        buttons.push(new ButtonBuilder()
            .setCustomId(`${customId}:search`)
            .setLabel('Rechercher')
            .setEmoji('🔍')
            .setStyle(ButtonStyle.Primary));
    }

    if (query)
    {
        buttons.push(new ButtonBuilder()
            .setCustomId(`${customId}:clear`)
            .setLabel('Effacer la recherche')
            .setStyle(ButtonStyle.Danger));
    }

    if (buttons.length)
    {
        rows.push(new ActionRowBuilder<ButtonBuilder>().addComponents(buttons));
    }

    return { rows, page: safePage };
}

// Ouvre la fenetre de recherche. onSubmit n'est jamais appele si l'utilisateur la ferme :
// Discord ne previent pas le bot dans ce cas, on ne doit donc pas bloquer dessus.
const openSearchModal = async (interaction: ButtonInteraction, query: string, onSubmit: (query: string) => SelectRow[]): Promise<void> => {
    // Identifiant unique par ouverture, pour ignorer les fenetres fermees precedemment.
    const modalId = `search:${interaction.id}`;

    const input = new TextInputBuilder()
        .setCustomId(SEARCH_INPUT_ID)
        .setStyle(TextInputStyle.Short)
        .setMaxLength(50)
        .setRequired(false);

    if (query) input.setValue(query);

    await interaction.showModal(new ModalBuilder()
        .setCustomId(modalId)
        .setTitle('Rechercher')
        .addLabelComponents(new LabelBuilder()
            .setLabel('Nom de l\'élément')
            .setTextInputComponent(input)));

    interaction.awaitModalSubmit({ filter: i => i.customId === modalId, time: SEARCH_TIMEOUT })
        .then(async submit => {
            if (!submit.isFromMessage()) return;
            const rows = onSubmit(submit.fields.getTextInputValue(SEARCH_INPUT_ID).trim());
            await submit.update({ components: rows });
        })
        .catch(error => {
            // Fenetre fermee ou laissee sans reponse : rien a faire.
            if (error?.code === DiscordjsErrorCodes.InteractionCollectorError) return;
            console.error('❌ Error during select search:', error);
        });
}

const useStringSelect = (values: StringSelectOption[], placeholder: string, customId?: string): SelectRow[] => {
    if (!customId)
    {
        customId = crypto.randomUUID();
    }

    return buildSelectRows(values, placeholder, customId, 0).rows;
}

const actionStringSelect = async (interaction: SelectInteraction, response: InteractionCallbackResponse<boolean>, values: StringSelectOption[], placeholder: string, callback: SelectCallback): Promise<void> => {
    const collectorFilter = (i: MessageComponentInteraction): boolean => i.user.id === interaction.user.id;

    const message = response.resource?.message;
    if (!message) {
        await interaction.editReply({
            content: 'Interaction response message is unavailable',
            components: [],
        });
        return;
    }

    let page = 0;
    let query = '';
    let timeout = SELECT_TIMEOUT;

    try {
        while (true) {
            const confirmation = await message.awaitMessageComponent({
                filter: collectorFilter,
                time: timeout
            });
            timeout = SELECT_TIMEOUT;

            if (confirmation.componentType === ComponentType.Button)
            {
                const [baseCustomId, buttonAction] = confirmation.customId.split(':');

                if (buttonAction === 'search')
                {
                    await openSearchModal(confirmation, query, (newQuery) => {
                        query = newQuery;
                        const result = buildSelectRows(values, placeholder, baseCustomId, 0, query);
                        page = result.page;
                        return result.rows;
                    });
                    // Laisse le temps de saisir la recherche, puis de choisir un resultat.
                    timeout = SEARCH_TIMEOUT + SELECT_TIMEOUT;
                    continue;
                }

                if (buttonAction === 'clear')
                {
                    query = '';
                    page = 0;
                }
                else
                {
                    page += buttonAction === 'next' ? 1 : -1;
                }

                const { rows, page: safePage } = buildSelectRows(values, placeholder, baseCustomId, page, query);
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
            content: 'Confirmation non reçue à temps, annulation',
            components: [],
        });
    }
}

export { useStringSelect, actionStringSelect };