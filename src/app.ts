import 'dotenv/config';
import path from 'node:path';
import { getCommandFilesData } from './utils/utils';
import { Client, Collection, Events, GatewayIntentBits } from 'discord.js';
import { Command } from './types';
import { connectDatabase, disconnectDatabase } from './lib/db';
import { initConst } from './utils/const';
import GLOBAL_BTN_LIST from './conf/globalBtnList';

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.commands = new Collection<string, Command>();

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`Connecte en tant que ${readyClient.user.tag}`);
  await connectDatabase();
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (interaction.isAutocomplete()) {
    const command = client.commands.get(interaction.commandName);
    if (!command || !command.autocomplete) return;

    try {
      await command.autocomplete(interaction);
    } catch (error) {
      console.error(error);
    }
    return;
  }

  if (interaction.isButton())
  {
    const [action, param] = interaction.customId.split(':');

    GLOBAL_BTN_LIST.forEach((btnAction) => {
      if (btnAction.actionName == action)
      {
        btnAction.action(interaction);
      }
    })
  }

  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(error);
    const reply = { content: "Une erreur est survenue lors de l'execution de cette commande.", ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply);
    } else {
      await interaction.reply(reply);
    }
  }
});

async function main() {
  // Charge la liste des véhicules et leurs stats depuis l'API du wiki Foxhole avant d'enregistrer
  // les commandes : addAction.ts lit ACTIONS_LIST dès son chargement (require).
  await initConst();

  // Charge dynamiquement toutes les commandes compilees dans dist/commands.
  const { commandsPath, commandFiles } = getCommandFilesData();
  for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const { command } = require(filePath) as { command: Command };
    client.commands.set(command.data.name, command);
  }

  await client.login(process.env.DISCORD_TOKEN);
}

main().catch((error) => {
  console.error('❌ Échec du démarrage du bot :', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Arrêt du bot...');
  await disconnectDatabase();
  client.destroy();
  process.exit(0);
});