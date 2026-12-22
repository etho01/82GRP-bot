import { ButtonInteraction } from "discord.js";
import { Action_Message_Type, showActionSelect } from "../commands/addActionMessage";

const GLOBAL_BTN_LIST = [
    {
        actionName : 'global__kill',
        action : async (interaction: ButtonInteraction) => {
            showActionSelect(interaction, Action_Message_Type.ACTION_KILL)
        }
    },
    {
        actionName : 'global__steel',
        action : async (interaction: ButtonInteraction) => {
            showActionSelect(interaction, Action_Message_Type.ACTION_STELL)
        }
    },
    {
        actionName : 'global__build',
        action : async (interaction: ButtonInteraction) => {
            showActionSelect(interaction, Action_Message_Type.ACTION_BUILD)
        }
    },
    {
        actionName : 'global__logi',
        action : async (interaction: ButtonInteraction) => {
            showActionSelect(interaction, Action_Message_Type.ACTION_LOGI)
        }
    },
    {
        actionName : 'global__viewAction',
        action : async (interaction: ButtonInteraction) => {
        //    showActionSelect(interaction, Action_Message_Type.ACTION_KILL)
        }
    },
]

export default GLOBAL_BTN_LIST;