import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js"

export interface BtnData {
    id: string, 
    style : ButtonStyle, 
    label : string, 
    emoji ?: string
}

const createButton = (data : BtnData) : ButtonBuilder => {
    const btn = new ButtonBuilder()
        .setCustomId(data.id)
        .setLabel(data.label)
        .setStyle(data.style);

    if (data.emoji)
    {
        btn.setEmoji(data.emoji);
    }

    return btn;
}

const createLineBtn = (btnList : BtnData[]) : ActionRowBuilder<ButtonBuilder> => {
    const line = new ActionRowBuilder<ButtonBuilder>();

    btnList.forEach((btnData) => {
        line.addComponents(createButton(btnData))
    })

    return line;
}

export {createButton, createLineBtn}