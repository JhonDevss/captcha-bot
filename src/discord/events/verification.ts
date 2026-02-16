import { createEvent } from "#base";
import {
  ensureVerificationConfig,
  logVerificationAttempt,
} from "../../database/verification.js";
import { createContainer } from "@magicyan/discord";

const activeCaptchas = new Map<
  string,
  {
    userId: string;
    code: string;
    attempts: number;
    timestamp: number;
  }
>();

setInterval(() => {
  const now = Date.now();
  for (const [key, value] of activeCaptchas.entries()) {
    if (now - value.timestamp > 3600000) {
      activeCaptchas.delete(key);
    }
  }
}, 3600000);

export function getCaptchaData(
  guildId: string,
  userId: string,
) {
  const key = `${guildId}-${userId}`;
  return activeCaptchas.get(key);
}

export function deleteCaptchaData(guildId: string, userId: string) {
  const key = `${guildId}-${userId}`;
  activeCaptchas.delete(key);
}

export function setCaptchaData(
  guildId: string,
  userId: string,
  code: string,
) {
  const key = `${guildId}-${userId}`;
  activeCaptchas.set(key, {
    userId,
    code,
    attempts: 0,
    timestamp: Date.now(),
  });
}

createEvent({
  name: "Captcha Verification",
  event: "messageCreate",
  async run(message) {
    if (message.author.bot || message.inGuild()) return;

    const userId = message.author.id;

    let guildId: string | null = null;
    let captchaData = null;

    for (const [key, data] of activeCaptchas.entries()) {
      if (data.userId === userId) {
        guildId = key.split("-")[0];
        captchaData = data;
        break;
      }
    }

    if (!guildId || !captchaData) return;

    const userInput = message.content.trim();

    if (userInput === captchaData.code) {
      deleteCaptchaData(guildId, userId);

      try {
        const guild = await message.client.guilds.fetch(guildId);
        const config = await ensureVerificationConfig(guildId);
        const member = await guild.members.fetch(userId);

        await member.roles.add(config.verifyRoleId);

        await logVerificationAttempt({
          guildId,
          userId,
          type: "captcha",
          status: "success",
          attempt: captchaData.attempts + 1,
          timestamp: new Date().toISOString(),
        });

        if (config.logChannelId) {
          try {
            const logChannel = await message.client.channels.fetch(
              config.logChannelId,
            );
            if (logChannel && logChannel.isTextBased()) {
              const now = new Date();
              const content = [
                `✅ **Verificação por Captcha - Sucesso**`,
                `**Usuário:** <@${userId}> (${userId})`,
                `**Tentativas:** ${captchaData.attempts + 1}/3`,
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

        return (message.channel as any).send(
          "✅ **Captcha correto!** Você foi verificado com sucesso!",
        );
      } catch (error) {
        console.error(error);
        return (message.channel as any).send(
          "❌ Erro ao verificar. Tente novamente.",
        );
      }
    } else {
      captchaData.attempts++;

      if (captchaData.attempts >= 3) {
        deleteCaptchaData(guildId, userId);

        await logVerificationAttempt({
          guildId,
          userId,
          type: "captcha",
          status: "failed",
          attempt: 3,
          timestamp: new Date().toISOString(),
        });

        const config = await ensureVerificationConfig(guildId);
        if (config.logChannelId) {
          try {
            const logChannel = await message.client.channels.fetch(
              config.logChannelId,
            );
            if (logChannel && logChannel.isTextBased()) {
              const now = new Date();
              const content = [
                `❌ **Verificação por Captcha - Falha**`,
                `**Usuário:** <@${userId}> (${userId})`,
                `**Razão:** 3 tentativas falhadas`,
                `**Data:** ${now.toLocaleString()}`,
              ].join("\n");

              const logContainer = createContainer("#ff0000", content);

              await (logChannel as any).send({
                flags: ["IsComponentsV2"],
                components: [logContainer],
              });
            }
          } catch (error) {
            console.error("Erro ao enviar log:", error);
          }
        }

        return (message.channel as any).send(
          "❌ **Você excedeu o limite de tentativas!** Tente novamente mais tarde.",
        );
      }

      await message.delete().catch(() => {});

      const remaining = 3 - captchaData.attempts;
      return (message.channel as any).send(
        `❌ **Captcha incorreto!** Você tem **${remaining}** tentativa(s) restante(s).`,
      );
    }
  },
});
