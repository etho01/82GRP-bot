import { AutocompleteInteraction, ChatInputCommandInteraction, CacheType, SlashCommandBuilder, InteractionCallbackResponse } from 'discord.js';
import { Command } from '../types';
import { actionStringSelect, useStringSelect } from '../utils/componant/select';
import { ACTIONS_LIST, Action } from '../utils/const';
import { prisma } from '../lib/db';

const QUANTITIES = Array.from({ length: 10 }, (_, i) => (i + 1).toString());

const getActionList = (nameAction: string): Action[] => {
    const nameList = nameAction.split('.');

    const searchActions = (actions: Action, names: string[], prevName?: string): Action[] => {
        if (!actions || !names.length) return [];

        if (prevName == undefined) {
            prevName = '';
        }

        for (const sub of actions.subActions || []) {
            if (sub.name === (prevName + names[0])) {
                return [sub, ...searchActions(sub, names.slice(1), prevName + names[0] + '.')];
            }
        }
        return [];
    };

    console.log(nameAction);

    return searchActions(ACTIONS_LIST, nameList);
};

const saveAction = async (actionName: string, quantity: number, userId: string) => {
    
    const typeActionValue = getActionList(actionName).find(action => action.typeAction)?.typeAction;

    if (!typeActionValue) {
        throw new Error(`Type action not found for action: ${actionName}`);
    }

    try {
        const prismaClient = prisma();
        await prismaClient.userAction.create({
            data: {
                action: actionName,
                typeAction: typeActionValue,
                userId: userId.toString(),
                quantité: quantity,
                date: new Date()
            }
        });
        console.log(`✅ Action saved: ${actionName} (${typeActionValue}) with quantity ${quantity} for user ${userId}`);
    } catch (error) {
        console.error(`❌ Error saving action:`, error);
        throw error;
    }
};

const getActionDescriptionParsed = (name: string) : string => {
    return getActionList(name).map(action => action.label).join(' > ');
};

const showSelect = async (action: Action, interaction: ChatInputCommandInteraction<CacheType>, response?: InteractionCallbackResponse<boolean>) => {
    if (!action || !action.subActions || !action.subActions.length) 
    {
        const quantityOptions = QUANTITIES.map(value => ({ label: value, value }));
        const quantityPlaceholder = 'Sélectionnez la quantité';
        const selectNumber = useStringSelect(quantityOptions, quantityPlaceholder);

        if (!response) 
        {
            response = await interaction.reply({
                content: getActionDescriptionParsed(action.name) + ' > Sélectionnez la quantité',
                components: selectNumber,
                ephemeral: true,
                withResponse: true
            });
        }
        else
        {
            interaction.editReply({ 
                content: getActionDescriptionParsed(action.name) + ' > Sélectionnez la quantité',
                components: selectNumber 
            });
        }

        actionStringSelect(interaction, response, quantityOptions, quantityPlaceholder, async (value) => {
        //    interaction.deleteReply();
                await interaction.editReply({
                    content: `✅ ${getActionDescriptionParsed(action.name)} > Quantité : ${value}`,
                    components: []
                });

                await saveAction(action.name, parseInt(value), interaction.user.id);
            return;
        })

        return
    };

    const categoryOptions = action.subActions.map(sub => ({ label: sub.label, value: sub.name }));
    const categoryPlaceholder = 'Sélectionnez une catégorie';
    const select = useStringSelect(categoryOptions, categoryPlaceholder);

    if (!response) 
    {
        response = await interaction.reply({
            content: getActionDescriptionParsed(action.name),
            components: select,
            ephemeral: true,
            withResponse: true
        });
    }
    else
    {
        interaction.editReply({ 
            content: getActionDescriptionParsed(action.name),
            components: select 
        });
    }

    actionStringSelect(interaction, response, categoryOptions, categoryPlaceholder, (value) => {
        if (action && action.subActions) {
            const subAction = action.subActions.find(sub => sub.name === value);
            if (!subAction) return;
            showSelect(subAction, interaction, response);
        }
    })
}

const addOptionList = (data : SlashCommandBuilder, actions?: Action[], hasNumber?: boolean, i : number = 0) => {
    if (!actions) return;

    if (hasNumber == undefined)
    {
        hasNumber = false;
    }

    data.addStringOption(option => {
        option.setName('action' + (i + 1));
        option.setDescription('Sélectionnez une action');
        option.setAutocomplete(true);
        return option;
    });

    const otherActions : Action[] = [];
    actions.forEach(action => {
        if (action.subActions && action.subActions.length > 0) {
            otherActions.push(...action.subActions);
        }
    });

    const lastOptionsHasNumber = actions.some(action => {
        return action.subActions == undefined || action.subActions.length === 0;
    })

    if (lastOptionsHasNumber || otherActions.length > 0)
    {
        addOptionList(data, otherActions, lastOptionsHasNumber, i + 1);
    }
}

const data = new SlashCommandBuilder()
        .setName('add-action')
        .setDescription('Ajoute une action !')

addOptionList(data, ACTIONS_LIST.subActions);

// Parcourt les options "actionN" deja saisies et renvoie le noeud valide le plus profond
// atteint, en s'arretant des que l'ordre/la valeur devient invalide.
type ChainResolution = {
    node: Action;
    completed: boolean;
    quantity?: string;
};

const resolveActionChain = (interaction: ChatInputCommandInteraction<CacheType>): ChainResolution => {
    let node: Action = ACTIONS_LIST;
    let i = 1;

    while (true) {
        const raw = interaction.options.getString(`action${i}`, false);
        if (raw === null) break;

        if (!node.subActions || !node.subActions.length) {
            if (QUANTITIES.includes(raw)) {
                return { node, completed: true, quantity: raw };
            }
            break;
        }

        const match = node.subActions.find(sub => sub.name === raw);
        if (!match) break;

        node = match;
        i++;
    }

    return { node, completed: false };
};

export const command: Command = {
    data: data,
    async execute(interaction) {
        const chain = resolveActionChain(interaction);

        if (chain.completed) {
            await interaction.reply({
                content: `✅ ${getActionDescriptionParsed(chain.node.name)} > Quantité : ${chain.quantity}`,
                ephemeral: true,
            });
            await saveAction(chain.node.name, parseInt(chain.quantity!), interaction.user.id);
            return;
        }

        // Si des options invalides/dans le desordre ont ete fournies au-dela du noeud
        // resolu, on les ignore et on reprend le flux interactif a partir de ce point.
        await showSelect(chain.node, interaction, undefined);
    },
    async autocomplete(interaction: AutocompleteInteraction) {
        const focused = interaction.options.getFocused(true);
        const match = /^action(\d+)$/.exec(focused.name);
        if (!match) {
            await interaction.respond([]);
            return;
        }

        const focusedIndex = Number(match[1]);
        let node: Action = ACTIONS_LIST;

        for (let i = 1; i < focusedIndex; i++) {
            const raw = interaction.options.getString(`action${i}`, false);
            if (raw === null || !node.subActions || !node.subActions.length) {
                await interaction.respond([]);
                return;
            }

            const sub = node.subActions.find(s => s.name === raw);
            if (!sub) {
                await interaction.respond([]);
                return;
            }

            node = sub;
        }

        const typed = focused.value.toLowerCase();

        if (!node.subActions || !node.subActions.length) {
            const choices = QUANTITIES
                .filter(value => value.startsWith(typed))
                .slice(0, 25)
                .map(value => ({ name: value, value }));
            await interaction.respond(choices);
            return;
        }

        const choices = node.subActions
            .filter(sub => sub.label.toLowerCase().includes(typed) || sub.name.toLowerCase().includes(typed))
            .slice(0, 25)
            .map(sub => ({ name: sub.label, value: sub.name }));

        await interaction.respond(choices);
    },
};

