import {
    SlashCommandBuilder,
    TextDisplayBuilder,
    ContainerBuilder,
    SeparatorBuilder,
    MessageFlags,
    PermissionFlagsBits
} from "discord.js";
import { removeAIChannel, isAIChannel } from "../../utils/aiHandler.js";

const cooldowns = new Map();

export default {
    data: new SlashCommandBuilder()
        .setName("deactivate")
        .setDescription("Turn off TuZhi AI in the current channel")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    cooldown: 5,

    async execute(interaction) {
        const userId = interaction.user.id;

        const buildMessageContainer = (title, message, color, emoji) => {
            const header = new TextDisplayBuilder().setContent(`${emoji} **${title}**`);
            const body = new TextDisplayBuilder().setContent(`> ${message}`);
            return new ContainerBuilder()
                .setAccentColor(color)
                .addTextDisplayComponents(header)
                .addSeparatorComponents(new SeparatorBuilder())
                .addTextDisplayComponents(body);
        };

        // Cooldown check
        if (cooldowns.has(userId)) {
            const expirationTime = cooldowns.get(userId);
            const timeLeft = (expirationTime - Date.now()) / 1000;

            if (timeLeft > 0) {
                const cooldownContainer = buildMessageContainer(
                    "Slow Down",
                    `Try again <t:${Math.floor(expirationTime / 1000)}:R>`,
                    0xFFA500,
                    "⏰"
                );

                const reply = await interaction.reply({
                    components: [cooldownContainer],
                    flags: MessageFlags.IsComponentsV2
                });

                setTimeout(() => reply.delete().catch(() => {}), 8000);
                return;
            }
        }

        cooldowns.set(userId, Date.now() + 5000);
        setTimeout(() => cooldowns.delete(userId), 5000);

        // Permission check
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            const warnContainer = buildMessageContainer(
                "No Permission",
                "Only **Server Administrators** can deactivate TuZhi AI!",
                0xFF6B6B,
                "🚫"
            );

            const reply = await interaction.reply({
                components: [warnContainer],
                flags: MessageFlags.IsComponentsV2
            });

            setTimeout(() => reply.delete().catch(() => {}), 10000);
            return;
        }

        const channelId = interaction.channelId;

        // Check if AI is enabled
        if (!isAIChannel(channelId)) {
            const warnContainer = buildMessageContainer(
                "Not Active Here",
                "TuZhi AI is not active in this channel! Use `/activate` to turn it on.",
                0xFFEB3B,
                "💤"
            );

            const reply = await interaction.reply({
                components: [warnContainer],
                flags: MessageFlags.IsComponentsV2
            });

            setTimeout(() => reply.delete().catch(() => {}), 8000);
            return;
        }

        // Remove channel
        removeAIChannel(channelId);

        // Success message
        const header = new TextDisplayBuilder().setContent(
            `😴 **TuZhi AI Deactivated**`
        );

        const body = new TextDisplayBuilder().setContent(
            `> I won't respond in this channel anymore!\n` +
            `> \n` +
            `> ✅ Your chat history is still saved\n` +
            `> ✅ Use \`/activate\` to turn me back on\n` +
            `> ✅ Use \`/clear-memory\` to delete your history\n` +
            `> \n` +
            `> See you around! 👋`
        );

        const footer = new TextDisplayBuilder().setContent(
            `**Deactivated by:** ${interaction.user.username}`
        );

        const container = new ContainerBuilder()
            .setAccentColor(0x95A5A6)
            .addTextDisplayComponents(header)
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(body)
            .addSeparatorComponents(new SeparatorBuilder())
            .addTextDisplayComponents(footer);

        await interaction.reply({
            components: [container],
            flags: MessageFlags.IsComponentsV2
        });
    }
};