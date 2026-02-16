import { createResponder } from "#base";
import { ResponderType } from "@constatic/base";
import { MessageFlags } from "discord.js";
import {
  buildVerificationConfigComponents,
  buildVerificationConfigContainer,
} from "../../utils/verification.js";
import {
  ensureVerificationConfig,
  saveVerificationConfig,
} from "../../../database/verification.js";

function parseId(input: string): string | null {
  const match = input.match(/\d{17,20}/);
  return match?.[0] ?? null;
}

function isValidColor(color: string): boolean {
  return /^#[0-9A-F]{6}$/i.test(color);
}

createResponder({
  customId: "verify_config_modal/:action",
  types: [ResponderType.Modal, ResponderType.ModalComponent],
  cache: "cached",
  parse: (params) => ({ action: params.action }),
  async run(interaction, params) {
    if (!interaction.isModalSubmit()) return;

    try {
      await interaction.deferReply({ flags: MessageFlags.Ephemeral });

      const action = params.action as
        | "set_type"
        | "set_role"
        | "set_channel"
        | "set_log_channel"
        | "set_color"
        | "set_message"
        | "set_image";

      const guildId = interaction.guildId!;

      if (action === "set_type") {
        const type = interaction.fields
          .getTextInputValue("type_input")
          .toLowerCase();

        if (type !== "captcha" && type !== "button") {
          await interaction.editReply({
            content: "❌ Digite apenas 'captcha' ou 'button'",
          });
          return;
        }

        const config = await ensureVerificationConfig(guildId);
        config.verifyType = type as "captcha" | "button";
        await saveVerificationConfig(config);

        const sourceMessage = interaction.message;
        if (sourceMessage && sourceMessage.edit) {
          await sourceMessage
            .edit({
              flags: ["IsComponentsV2"],
              components: [
                buildVerificationConfigContainer(config),
                ...buildVerificationConfigComponents(),
              ],
            })
            .catch(() => {});
        }

        await interaction.editReply({
          content: `✅ Tipo definido como **${type === "captcha" ? "🔤 Captcha" : "🔘 Botão"}**`,
        });
        return;
      }

      if (action === "set_role") {
        const input = interaction.fields.getTextInputValue("role_input");
        const roleId = parseId(input);

        if (!roleId) {
          await interaction.editReply({
            content: "❌ ID de cargo inválido",
          });
          return;
        }

        try {
          const role = await interaction.guild?.roles.fetch(roleId);
          if (!role) {
            await interaction.editReply({
              content: "❌ Cargo não encontrado",
            });
            return;
          }

          const config = await ensureVerificationConfig(guildId);
          config.verifyRoleId = roleId;
          await saveVerificationConfig(config);

          const sourceMessage = interaction.message;
          if (sourceMessage && sourceMessage.edit) {
            await sourceMessage
              .edit({
                flags: ["IsComponentsV2"],
                components: [
                  buildVerificationConfigContainer(config),
                  ...buildVerificationConfigComponents(),
                ],
              })
              .catch(() => {});
          }

          await interaction.editReply({
            content: `✅ Cargo definido como ${role}`,
          });
        } catch (error) {
          await interaction.editReply({
            content: "❌ Erro ao definir o cargo",
          });
        }
        return;
      }

      if (action === "set_channel") {
        const input = interaction.fields.getTextInputValue("channel_input");
        const channelId = parseId(input);

        if (!channelId) {
          await interaction.editReply({
            content: "❌ ID de canal inválido",
          });
          return;
        }

        try {
          const channel = await interaction.client.channels.fetch(channelId);
          if (!channel || !channel.isTextBased()) {
            await interaction.editReply({
              content:
                "❌ Canal não encontrado ou não é um canal de texto",
            });
            return;
          }

          const config = await ensureVerificationConfig(guildId);
          config.panelChannelId = channelId;
          await saveVerificationConfig(config);

          const sourceMessage = interaction.message;
          if (sourceMessage && sourceMessage.edit) {
            await sourceMessage
              .edit({
                flags: ["IsComponentsV2"],
                components: [
                  buildVerificationConfigContainer(config),
                  ...buildVerificationConfigComponents(),
                ],
              })
              .catch(() => {});
          }

          await interaction.editReply({
            content: `✅ Canal definido como ${channel}`,
          });
        } catch (error) {
          await interaction.editReply({
            content: "❌ Erro ao definir o canal",
          });
        }
        return;
      }

      if (action === "set_log_channel") {
        const input = interaction.fields.getTextInputValue("log_channel_input");

        if (!input) {
          const config = await ensureVerificationConfig(guildId);
          config.logChannelId = undefined;
          await saveVerificationConfig(config);

          const sourceMessage = interaction.message;
          if (sourceMessage && sourceMessage.edit) {
            await sourceMessage
              .edit({
                flags: ["IsComponentsV2"],
                components: [
                  buildVerificationConfigContainer(config),
                  ...buildVerificationConfigComponents(),
                ],
              })
              .catch(() => {});
          }

          await interaction.editReply({
            content: "✅ Canal de logs removido",
          });
          return;
        }

        const channelId = parseId(input);

        if (!channelId) {
          await interaction.editReply({
            content: "❌ ID de canal inválido",
          });
          return;
        }

        try {
          const channel = await interaction.client.channels.fetch(channelId);
          if (!channel || !channel.isTextBased()) {
            await interaction.editReply({
              content:
                "❌ Canal não encontrado ou não é um canal de texto",
            });
            return;
          }

          const config = await ensureVerificationConfig(guildId);
          config.logChannelId = channelId;
          await saveVerificationConfig(config);

          const sourceMessage = interaction.message;
          if (sourceMessage && sourceMessage.edit) {
            await sourceMessage
              .edit({
                flags: ["IsComponentsV2"],
                components: [
                  buildVerificationConfigContainer(config),
                  ...buildVerificationConfigComponents(),
                ],
              })
              .catch(() => {});
          }

          await interaction.editReply({
            content: `✅ Canal de logs definido como ${channel}`,
          });
        } catch (error) {
          await interaction.editReply({
            content: "❌ Erro ao definir o canal de logs",
          });
        }
        return;
      }

      if (action === "set_color") {
        const color = interaction.fields.getTextInputValue("color_input");

        if (!isValidColor(color)) {
          await interaction.editReply({
            content:
              "❌ Cor inválida. Use formato hexadecimal: #000000",
          });
          return;
        }

        const config = await ensureVerificationConfig(guildId);
        config.panelColor = color;
        await saveVerificationConfig(config);

        const sourceMessage = interaction.message;
        if (sourceMessage && sourceMessage.edit) {
          await sourceMessage
            .edit({
              flags: ["IsComponentsV2"],
              components: [
                buildVerificationConfigContainer(config),
                ...buildVerificationConfigComponents(),
              ],
            })
            .catch(() => {});
        }

        await interaction.editReply({
          content: `✅ Cor definida como **${color}**`,
        });
        return;
      }

      if (action === "set_message") {
        const message = interaction.fields.getTextInputValue("message_input");

        if (!message || message.trim().length === 0) {
          await interaction.editReply({
            content: "❌ Mensagem não pode estar vazia",
          });
          return;
        }

        const config = await ensureVerificationConfig(guildId);
        config.panelMessage = message;
        await saveVerificationConfig(config);

        const sourceMessage = interaction.message;
        if (sourceMessage && sourceMessage.edit) {
          await sourceMessage
            .edit({
              flags: ["IsComponentsV2"],
              components: [
                buildVerificationConfigContainer(config),
                ...buildVerificationConfigComponents(),
              ],
            })
            .catch(() => {});
        }

        await interaction.editReply({
          content: "✅ Mensagem definida com sucesso",
        });
        return;
      }

      if (action === "set_image") {
        const imageUrl = interaction.fields.getTextInputValue("image_input");

        if (imageUrl && !imageUrl.startsWith("http")) {
          await interaction.editReply({
            content: "❌ URL inválida",
          });
          return;
        }

        const config = await ensureVerificationConfig(guildId);
        config.panelImageUrl = imageUrl || undefined;
        await saveVerificationConfig(config);

        const sourceMessage = interaction.message;
        if (sourceMessage && sourceMessage.edit) {
          await sourceMessage
            .edit({
              flags: ["IsComponentsV2"],
              components: [
                buildVerificationConfigContainer(config),
                ...buildVerificationConfigComponents(),
              ],
            })
            .catch(() => {});
        }

        await interaction.editReply({
          content: imageUrl
            ? "✅ Imagem definida com sucesso"
            : "✅ Imagem removida",
        });
        return;
      }
    } catch (error) {
      console.error("❌ Erro no modal verify_config:", error);

      const payload = {
        content: "❌ Algo deu errado. Tente novamente.",
      };

      if (interaction.deferred || interaction.replied) {
        await interaction.editReply(payload).catch(() => {});
      } else {
        await interaction.reply({ ...payload, flags: MessageFlags.Ephemeral }).catch(() => {});
      }
    }
  },
});
