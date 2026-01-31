import {
    SlashCommandBuilder,
    TextDisplayBuilder,
    ContainerBuilder,
    SeparatorBuilder,
    MessageFlags,
    PermissionFlagsBits,
    ChannelType
} from "discord.js";
import { addAIChannel, isAIChannel } from "../../utils/aiHandler.js";

const cooldowns = new Map();

export default {
    data: new SlashCommandBuilder()
        .setName("activate")
        .setDescription("Turn on TuZhi AI in a channel - let the fun begin!")
        .addChannelOption(option =>
            option.setName("channel")
                .setDescription("Select the channel where TuZhi will chat")
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        )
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
                    "Hold On!",
                    `Please wait, you can use this command again <t:${Math.floor(expirationTime / 1000)}:R>`,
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
                "Permission Denied",
                "Only **Server Administrators** can activate TuZhi AI!",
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

        const channel = interaction.options.getChannel("channel");
        
        if (!channel || channel.type !== ChannelType.GuildText) {
            const errorContainer = buildMessageContainer(
                "Invalid Channel",
                "Please select a valid text channel!",
                0xFF6B6B,
                "❌"
            );

            const reply = await interaction.reply({
                components: [errorContainer],
                flags: MessageFlags.IsComponentsV2
            });

            setTimeout(() => reply.delete().catch(() => {}), 8000);
            return;
        }

        // Check if already enabled
        if (isAIChannel(channel.id)) {
            const warnContainer = buildMessageContainer(
                "Already Active",
                `TuZhi AI is already active in <#${channel.id}>!`,
                0x4ECDC4,
                "✨"
            );

            const reply = await interaction.reply({
                components: [warnContainer],
                flags: MessageFlags.IsComponentsV2
            });

            setTimeout(() => reply.delete().catch(() => {}), 8000);
            return;
        }

        // Add channel
        addAIChannel(channel.id);

        // Success message
        const header = new TextDisplayBuilder().setContent(
            `🎉 **TuZhi AI Successfully Activated!**`
        );

        const body = new TextDisplayBuilder().setContent(
            `> **Channel:** <#${channel.id}>\n` +
            `> \n` +
            `> ✅ I'll respond to all messages automatically\n` +
            `> ✅ No need to ping or mention me\n` +
            `> ✅ Chat history saved per user\n` +
            `> ✅ Math, Science, Fun - everything!\n` +
            `> \n` +
            `> 🎮 **What I Can Do:**\n` +
            `> • Fun conversations (Hinglish & English)\n` +
            `> • Help with Math & Science\n` +
            `> • Share Jokes, Facts, Advice\n` +
            `> • Provide Server info\n` +
            `> • And much more!\n` +
            `> \n` +
            `> 💡 **Useful Commands:**\n` +
            `> \`/deactivate\` - Turn off AI in this channel\n` +
            `> \`/clear-memory\` - Reset your chat history`
        );

        const footer = new TextDisplayBuilder().setContent(
            `**Activated by:** ${interaction.user.username} • Ready to chat! 🚀`
        );

        const container = new ContainerBuilder()
            .setAccentColor(0x00D9FF)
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