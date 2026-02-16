import { createResponder } from "#base";
import { ResponderType } from "@constatic/base";
import {
  ActionRowBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ButtonBuilder,
  ButtonStyle,
} from "discord.js";
import { createContainer } from "@magicyan/discord";

createResponder({
  customId: "/verify_config_action/:action",
  types: [ResponderType.Button],
  cache: "cached",
  parse: (params) => ({ action: params.action }),
  async run(interaction, params) {
    if (!interaction.isButton()) return;

    const action = params.action as
      | "set_type"
      | "set_role"
      | "set_channel"
      | "set_log_channel"
      | "set_color"
      | "set_message"
      | "set_image";

    if (action === "set_type") {
      await interaction.reply({
        flags: ["Ephemeral", "IsComponentsV2"],
        components: [
          createContainer(
            "#5865F2",
            "## Selecione o tipo de verificação\nEscolha entre captcha ou botão.",
          ),
          createContainer({
            components: [
              new ButtonBuilder({
                customId: "/verify_set_type/captcha",
                label: "Captcha",
                emoji: "🔤",
                style: ButtonStyle.Primary,
              }),
              new ButtonBuilder({
                customId: "/verify_set_type/button",
                label: "Botão",
                emoji: "🔘",
                style: ButtonStyle.Success,
              }),
            ],
          }),
        ],
      });
      return;
    }

    const modals: Record<string, ModalBuilder> = {
      set_role: new ModalBuilder()
        .setCustomId("verify_config_modal/set_role")
        .setTitle("Cargo Verificado")
        .addComponents(
          new ActionRowBuilder<TextInputBuilder>().addComponents(
            new TextInputBuilder()
              .setCustomId("role_input")
              .setLabel("ID ou menção do cargo")
              .setStyle(TextInputStyle.Short)
              .setPlaceholder("Digite o ID ou @cargo")
              .setRequired(true),
          ),
        ),
      set_channel: new ModalBuilder()
        .setCustomId("verify_config_modal/set_channel")
        .setTitle("Canal do Painel")
        .addComponents(
          new ActionRowBuilder<TextInputBuilder>().addComponents(
            new TextInputBuilder()
              .setCustomId("channel_input")
              .setLabel("ID ou menção do canal")
              .setStyle(TextInputStyle.Short)
              .setPlaceholder("Digite o ID ou #canal")
              .setRequired(true),
          ),
        ),
      set_log_channel: new ModalBuilder()
        .setCustomId("verify_config_modal/set_log_channel")
        .setTitle("Canal de Logs")
        .addComponents(
          new ActionRowBuilder<TextInputBuilder>().addComponents(
            new TextInputBuilder()
              .setCustomId("log_channel_input")
              .setLabel("ID ou menção do canal")
              .setStyle(TextInputStyle.Short)
              .setPlaceholder("Digite o ID ou #canal")
              .setRequired(false),
          ),
        ),
      set_color: new ModalBuilder()
        .setCustomId("verify_config_modal/set_color")
        .setTitle("Cor do Painel")
        .addComponents(
          new ActionRowBuilder<TextInputBuilder>().addComponents(
            new TextInputBuilder()
              .setCustomId("color_input")
              .setLabel("Código da cor (ex: #5865F2)")
              .setStyle(TextInputStyle.Short)
              .setPlaceholder("#5865F2")
              .setRequired(true),
          ),
        ),
      set_message: new ModalBuilder()
        .setCustomId("verify_config_modal/set_message")
        .setTitle("Mensagem do Painel")
        .addComponents(
          new ActionRowBuilder<TextInputBuilder>().addComponents(
            new TextInputBuilder()
              .setCustomId("message_input")
              .setLabel("Mensagem do painel")
              .setStyle(TextInputStyle.Paragraph)
              .setPlaceholder("Clique para se verificar")
              .setMaxLength(4000)
              .setRequired(true),
          ),
        ),
      set_image: new ModalBuilder()
        .setCustomId("verify_config_modal/set_image")
        .setTitle("URL da Imagem")
        .addComponents(
          new ActionRowBuilder<TextInputBuilder>().addComponents(
            new TextInputBuilder()
              .setCustomId("image_input")
              .setLabel("URL da imagem (opcional)")
              .setStyle(TextInputStyle.Short)
              .setPlaceholder("https://...")
              .setRequired(false),
          ),
        ),
    };

    const modal = modals[action];
    if (modal) {
      await interaction.showModal(modal);
    }
  },
});
