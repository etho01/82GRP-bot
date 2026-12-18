import { CacheType, Interaction } from "discord.js";

const GLOBAL_BTN_LIST = [
    {
        actionName : 'gloal_addAction',
        action : (interaction: Interaction<CacheType>) => {
            console.log('f"e')
        }
    }
]

export default GLOBAL_BTN_LIST;