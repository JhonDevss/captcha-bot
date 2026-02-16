import { createResponder } from "#base";
import { ResponderType } from "@constatic/base";
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  AttachmentBuilder,
} from "discord.js";
import {
  ensureVerificationConfig,
  logVerificationAttempt,
} from "../../../database/verification.js";
import { generateCaptcha } from "../../../functions/captcha.js";
import { createContainer } from "@magicyan/discord";
import {
  setCaptchaData,
  deleteCaptchaData,
} from "../../events/verification.js";

createResponder({
  customId: "verify_start_captcha",
  types: [ResponderType.Button],
  cache: "cached",
  async run(interaction) {
    if (!interaction.isButton()) return;

    const config = await ensureVerificationConfig(interaction.guildId!);

    if (config.verifyType !== "captcha") {
      await interaction.reply({
        content: "❌ Sistema de captcha não ativado",
        ephemeral: true,
      });
      return;
    }

    const member = interaction.member;
    if (!member || typeof member === "string") {
      await interaction.reply({
        content: "❌ Não foi possível verificar sua identidade",
        ephemeral: true,
      });
      return;
    }

    const hasRole = member.roles.cache.has(config.verifyRoleId);
    if (hasRole) {
      await interaction.reply({
        content: "✅ Você já está verificado",
        ephemeral: true,
      });
      return;
    }

    try {
      const captcha = await generateCaptcha();

      setCaptchaData(
        interaction.guildId!,
        interaction.user.id,
        captcha.text,
      );

      const attachment = new AttachmentBuilder(captcha.imageBuffer, {
        name: "captcha.png",
      });

      const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId("verify_captcha_cancel")
          .setLabel("Cancelar")
          .setStyle(ButtonStyle.Danger),
      );

      try {
        await interaction.user.send({
          content:
            "🔐 **Resolva o captcha abaixo:**\n\nDigite os 6 caracteres (maiúsculas e minúsculas importam) aqui no meu privado.\nVocê tem 3 tentativas.",
          files: [attachment],
          components: [row],
        });

        await interaction.reply({
          content:
            "📩 **Captcha enviado!**\nVerifique seu privado para resolver o captcha.",
          ephemeral: true,
        });
      } catch (dmError) {
        await interaction.reply({
          content:
            "❌ **Erro ao enviar captcha**\nAbra seu privado para receber mensagens do servidor.",
          ephemeral: true,
        });
      }
    } catch (error) {
      console.error(error);
      await interaction.reply({
        content: "❌ Erro ao gerar captcha",
        ephemeral: true,
      });
    }
  },
});

createResponder({
  customId: "verify_button_click",
  types: [ResponderType.Button],
  cache: "cached",
  async run(interaction) {
    if (!interaction.isButton()) return;

    const config = await ensureVerificationConfig(interaction.guildId!);

    if (config.verifyType !== "button") {
      await interaction.reply({
        content: "❌ Sistema de botão não ativado",
        ephemeral: true,
      });
      return;
    }

    const member = interaction.member;
    if (!member || typeof member === "string") {
      await interaction.reply({
        content: "❌ Não foi possível verificar sua identidade",
        ephemeral: true,
      });
      return;
    }

    const hasRole = member.roles.cache.has(config.verifyRoleId);
    if (hasRole) {
      await interaction.reply({
        content: "✅ Você já está verificado",
        ephemeral: true,
      });
      return;
    }

    try {
      await member.roles.add(config.verifyRoleId);

      await logVerificationAttempt({
        guildId: interaction.guildId!,
        userId: interaction.user.id,
        type: "button",
        status: "success",
        timestamp: new Date().toISOString(),
      });

      if (config.logChannelId) {
        try {
          const logChannel = await interaction.client.channels.fetch(
            config.logChannelId,
          );
          if (logChannel && logChannel.isTextBased()) {
            const now = new Date();
            const content = [
              `✅ **Verificação por Botão**`,
              `**Usuário:** ${interaction.user} (${interaction.user.id})`,
              `**Data:** ${now.toLocaleString()}`,
            ].join("\n");

            const logContainer = createContainer(
              config.panelColor as `#${string}`,
              content,
            );

            await (logChannel as any).send({
              flags: ["IsComponentsV2"],
              components: [logContainer],
            });
          }
        } catch (error) {
          console.error("Erro ao enviar log:", error);
        }
      }

      await interaction.reply({
        content: "✅ Você foi verificado com sucesso! Bem-vindo!",
        ephemeral: true,
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({
        content: "❌ Erro ao verificar. Tente novamente.",
        ephemeral: true,
      });
    }
  },
});

createResponder({
  customId: "verify_captcha_cancel",
  types: [ResponderType.Button],
  cache: "cached",
  async run(interaction) {
    if (!interaction.isButton()) return;

    deleteCaptchaData(interaction.guildId!, interaction.user.id);

    await interaction.reply({
      content: "❌ Verificação cancelada",
      ephemeral: true,
    });
  },
});
