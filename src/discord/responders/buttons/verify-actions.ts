import { createResponder } from "#base";
import { ResponderType } from "@constatic/base";
import { createContainer } from "@magicyan/discord";
import {
  buildVerificationConfigComponents,
  buildVerificationConfigContainer,
  buildVerificationPanelComponents,
  buildVerificationPanelContainer,
} from "../../utils/verification.js";
import {
  ensureVerificationConfig,
} from "../../../database/verification.js";

createResponder({
  customId: "/verify_config_action/preview",
  types: [ResponderType.Button],
  cache: "cached",
  async run(interaction) {
    if (!interaction.isButton()) return;

    const config = await ensureVerificationConfig(interaction.guildId!);

    if (!config.verifyRoleId || !config.panelChannelId) {
      await interaction.reply({
        content:
          "❌ Configure o cargo e canal antes de visualizar",
        ephemeral: true,
      });
      return;
    }

    await interaction.reply({
      flags: ["Ephemeral", "IsComponentsV2"],
      components: [
        createContainer(
          "#5865F2",
          "## 📋 Visualização do Painel\nConfira como ficará o painel de verificação.",
        ),
        buildVerificationPanelContainer(config),
        ...buildVerificationPanelComponents(config),
      ],
    });
  },
});

createResponder({
  customId: "/verify_config_action/send_panel",
  types: [ResponderType.Button],
  cache: "cached",
  async run(interaction) {
    if (!interaction.isButton()) return;

    const config = await ensureVerificationConfig(interaction.guildId!);

    if (!config.verifyRoleId || !config.panelChannelId) {
      await interaction.reply({
        content:
          "❌ Configure o cargo e canal antes de enviar o painel",
        ephemeral: true,
      });
      return;
    }

    try {
      const channel = await interaction.client.channels.fetch(
        config.panelChannelId,
      );

      if (!channel || !channel.isTextBased()) {
        await interaction.reply({
          content: "❌ Canal configurado não é válido",
          ephemeral: true,
        });
        return;
      }

      await (channel as any).send({
        flags: ["IsComponentsV2"],
        components: [
          buildVerificationPanelContainer(config),
          ...buildVerificationPanelComponents(config),
        ],
      });

      await interaction.reply({
        flags: ["Ephemeral", "IsComponentsV2"],
        components: [
          createContainer(
            "#43B581",
            "## ✅ Painel Enviado\nO painel de verificação foi enviado com sucesso!",
          ),
          buildVerificationConfigContainer(config),
          ...buildVerificationConfigComponents(),
        ],
      });
    } catch (error) {
      console.error(error);
      await interaction.reply({
        content: "❌ Erro ao enviar o painel",
        ephemeral: true,
      });
    }
  },
});
