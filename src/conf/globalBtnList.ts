import { CacheType, Interaction, LabelBuilder, ModalBuilder } from "discord.js";

const GLOBAL_BTN_LIST = [
    {
        actionName : 'gloal_addAction',
        action : async (interaction: Interaction<CacheType>) => {
            const modal = new ModalBuilder().setCustomId('myModal').setTitle('My Modal');

            const checkboxLabel = new LabelBuilder()
                .setLabel('Did you enjoy this modal?')
                .setCheckboxComponent((checkbox) => checkbox.setCustomId('checkbox'));
            modal.addLabelComponents(checkboxLabel);

            await interaction.showModal(modal)
        }
    }
]

export default GLOBAL_BTN_LIST;