import { createCommand } from "#base";
import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  ChannelType,
  PermissionFlagsBits,
} from "discord.js";
import {
  buildVerificationConfigComponents,
  buildVerificationConfigContainer,
} from "../../utils/verification.js";
import {
  ensureVerificationConfig,
} from "../../../database/verification.js";

createCommand({
  name: "verify",
  description: "Sistema de verificação de membros",
  type: ApplicationCommandType.ChatInput,
  dmPermission: false,
  defaultMemberPermissions: PermissionFlagsBits.Administrator,
  options: [
    {
      name: "setup",
      description: "Configurar o sistema de verificação",
      type: ApplicationCommandOptionType.Subcommand,
    },
    {
      name: "send",
      description: "Enviar o painel de verificação em um canal",
      type: ApplicationCommandOptionType.Subcommand,
      options: [
        {
          name: "channel",
          description: "Canal para enviar o painel",
          type: ApplicationCommandOptionType.Channel,
          required: true,
          channelTypes: [
            ChannelType.GuildText,
            ChannelType.GuildAnnouncement,
          ],
        },
      ],
    },
  ],

  async run(interaction) {
    if (!interaction.guild || !interaction.guildId) {
      await interaction.reply({
        content: "❌ Este comando só pode ser usado em servidores.",
        ephemeral: true,
      });
      return;
    }

    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      await interaction.reply({
        content: "❌ Apenas administradores podem usar este comando.",
        ephemeral: true,
      });
      return;
    }

    const subcommand = interaction.options.getSubcommand(true);
    const guildId = interaction.guildId;

    if (subcommand === "setup") {
      const config = await ensureVerificationConfig(guildId);

      await interaction.reply({
        flags: ["Ephemeral", "IsComponentsV2"],
        components: [
          buildVerificationConfigContainer(config),
          ...buildVerificationConfigComponents(),
        ],
      });
      return;
    }

    if (subcommand === "send") {
      const channel = interaction.options.getChannel("channel", true);

      if (!channel.isTextBased()) {
        await interaction.reply({
          content: "❌ O canal selecionado não aceita mensagens.",
          ephemeral: true,
        });
        return;
      }

      const config = await ensureVerificationConfig(guildId);

      if (!config.verifyRoleId || !config.panelChannelId) {
        await interaction.reply({
          content: "❌ Configure o cargo e canal antes de enviar o painel.",
          ephemeral: true,
        });
        return;
      }

      // TODO: Send verification panel
      await interaction.reply({
        content: "✅ Painel será enviado em breve!",
        ephemeral: true,
      });
      return;
    }
  },
});
