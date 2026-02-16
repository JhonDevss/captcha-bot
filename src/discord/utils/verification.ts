import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ThumbnailBuilder,
} from "discord.js";
import { createContainer, createSection } from "@magicyan/discord";
import type { VerificationConfig } from "../../database/verification.js";

export function buildVerificationConfigContainer(
  config: VerificationConfig,
) {
  const lines = [
    "## 🔐 Configuração de Verificação",
    "Use os botões abaixo para configurar o sistema.",
    "",
    `**Tipo:** ${config.verifyType === "captcha" ? "🔤 Captcha" : "🔘 Botão"}`,
    `**Cargo verificado:** ${config.verifyRoleId ? `<@&${config.verifyRoleId}>` : "Não definido"}`,
    `**Canal do painel:** ${config.panelChannelId ? `<#${config.panelChannelId}>` : "Não definido"}`,
    `**Canal de logs:** ${config.logChannelId ? `<#${config.logChannelId}>` : "Não definido"}`,
    `**Cor:** ${config.panelColor}`,
  ];

  return createContainer(
    config.panelColor as `#${string}`,
    buildSectionWithThumbnail(lines.join("\n")),
  );
}

export function buildVerificationConfigComponents() {
  const row1 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("/verify_config_action/set_type")
      .setLabel("Tipo de verificação")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("/verify_config_action/set_role")
      .setLabel("Cargo verificado")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("/verify_config_action/set_channel")
      .setLabel("Canal do painel")
      .setStyle(ButtonStyle.Secondary),
  );

  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("/verify_config_action/set_log_channel")
      .setLabel("Canal de logs")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("/verify_config_action/set_color")
      .setLabel("Cor do painel")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("/verify_config_action/set_message")
      .setLabel("Mensagem")
      .setStyle(ButtonStyle.Secondary),
  );

  const row3 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("/verify_config_action/set_image")
      .setLabel("Adicionar imagem")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("/verify_config_action/preview")
      .setLabel("Visualizar")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("/verify_config_action/send_panel")
      .setLabel("Enviar painel")
      .setStyle(ButtonStyle.Success),
  );

  return [row1, row2, row3];
}

export function buildVerificationPanelContainer(
  config: VerificationConfig,
) {
  const content = config.panelMessage || "Clique para se verificar";

  return createContainer(
    config.panelColor as `#${string}`,
    buildSectionWithThumbnail(
      content,
      config.panelImageUrl || undefined,
    ),
  );
}

export function buildVerificationPanelComponents(
  config: VerificationConfig,
) {
  const row = new ActionRowBuilder<ButtonBuilder>();

  if (config.verifyType === "captcha") {
    row.addComponents(
      new ButtonBuilder()
        .setCustomId("verify_start_captcha")
        .setLabel("Resolver Captcha")
        .setStyle(ButtonStyle.Primary),
    );
  } else {
    row.addComponents(
      new ButtonBuilder()
        .setCustomId("verify_button_click")
        .setLabel("Verificar")
        .setStyle(ButtonStyle.Primary),
    );
  }

  return [row];
}

export function buildSectionWithThumbnail(
  content: string,
  thumbnailUrl?: string | null,
) {
  const safeContent = content?.trim?.() ? content : "•";

  if (thumbnailUrl) {
    return createSection({
      content: safeContent,
      thumbnail: new ThumbnailBuilder().setURL(thumbnailUrl),
    } as any);
  }

  return safeContent;
}

export function formatChannelMention(id?: string | null) {
  if (!id) return "Não definido";
  return `<#${id}>`;
}

export function formatRoleMention(id?: string | null) {
  if (!id) return "Não definido";
  return `<@&${id}>`;
}
