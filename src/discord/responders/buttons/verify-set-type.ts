import { createResponder } from "#base";
import { ResponderType } from "@constatic/base";
import { MessageFlags } from "discord.js";
import {
  ensureVerificationConfig,
  saveVerificationConfig,
} from "../../../database/verification.js";
import {
  buildVerificationConfigComponents,
  buildVerificationConfigContainer,
} from "../../utils/verification.js";

createResponder({
  customId: "/verify_set_type/:type",
  types: [ResponderType.Button],
  cache: "cached",
  parse: (params) => ({ type: params.type }),
  async run(interaction, params) {
    if (!interaction.isButton()) return;

    try {
      await interaction.deferReply({ flags: MessageFlags.Ephemeral });

      const type = params.type as "captcha" | "button";
      const guildId = interaction.guildId!;

      const config = await ensureVerificationConfig(guildId);
      config.verifyType = type;
      await saveVerificationConfig(config);

      try {
        const messages = await interaction.channel?.messages.fetch({ limit: 10 });
        const configMessage = messages?.find(
          (m) =>
            m.author.id === interaction.client.user?.id &&
            m.components.length > 0 &&
            m.components.some((row) => {
              if ("components" in row) {
                return row.components.some(
                  (c) => "customId" in c && c.customId?.includes("verify_config_action"),
                );
              }
              return false;
            }),
        );

        if (configMessage) {
          await configMessage
            .edit({
              flags: ["IsComponentsV2"],
              components: [
                buildVerificationConfigContainer(config),
                ...buildVerificationConfigComponents(),
              ],
            })
            .catch(() => {});
        }
      } catch (e) {
      }

      await interaction.editReply({
        content: `✅ Tipo definido como **${type === "captcha" ? "🔤 Captcha" : "🔘 Botão"}**`,
      });
    } catch (error) {
      console.error("❌ Erro ao definir tipo:", error);

      const payload = {
        content: "❌ Algo deu errado. Tente novamente.",
      };

      if (interaction.deferred || interaction.replied) {
        await interaction.editReply(payload).catch(() => {});
      } else {
        await interaction.reply(payload).catch(() => {});
      }
    }
  },
});
