import { CacheType, Interaction, LabelBuilder, ModalBuilder } from "discord.js";
import { Action_Message_Type, showModalAddAction } from "../commands/addActionMessage";

const GLOBAL_BTN_LIST = [
    {
        actionName : 'global__kill',
        action : async (interaction: Interaction<CacheType>) => {
            showModalAddAction(interaction, Action_Message_Type.ACTION_KILL)
        }
    },
    {
        actionName : 'global__steel',
        action : async (interaction: Interaction<CacheType>) => {
            showModalAddAction(interaction, Action_Message_Type.ACTION_STELL)
        }
    },
    {
        actionName : 'global__build',
        action : async (interaction: Interaction<CacheType>) => {
            showModalAddAction(interaction, Action_Message_Type.ACTION_BUILD)
        }
    },
    {
        actionName : 'global__logi',
        action : async (interaction: Interaction<CacheType>) => {
            showModalAddAction(interaction, Action_Message_Type.ACTION_LOGI)
        }
    },
    {
        actionName : 'global__viewAction',
        action : async (interaction: Interaction<CacheType>) => {
        //    showModalAddAction(interaction, Action_Message_Type.ACTION_KILL)
        }
    },
]

export default GLOBAL_BTN_LIST;