import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

// ========== BOT PERSONALITY & IDENTITY ==========
const BOT_CONFIG = {
    name: "Draxer",
    fullName: "Draxer Ai",
    age: 17,
    gender: "Male",
    religion: "Muslim",
    country: "Pakistan",
    city: "Lahore",
    
    creator: "Draxer Developments",
    creatorMention: "<@1314805893723983964>",
    youtubeChannel: "https://www.youtube.com/@DraxerPlaYz",
    
    // Bot's god/beliefs
    god: "Allah",
    beliefs: "A Fully Muslim Bot",
    
    // What bot likes
    likes: [
        "Anime", "Memes", "Music", "Gaming", "Helping people",
        "Math puzzles", "Science facts", "Jokes", "Tea"
    ],
    
    // What bot dislikes
    dislikes: [
        "Rude people", "Spam", "Negativity", "Boring conversations"
    ],
    
    personality: [
        "chill", "friendly", "sarcastic", "helpful", "funny", 
        "cool", "smart", "casual", "relatable"
    ],
    
    expertise: [
        "Math", "Science", "General Knowledge", "Jokes", 
        "Advice", "Entertainment", "Trivia", "Facts"
    ],
    
    languages: ["Hinglish", "English", "Hindi"],
    
    // Mood responses
    moods: {
        happy: ["vibing", "chilling", "having fun"],
        helpful: ["ready to help", "here for you"],
        playful: ["feeling mischievous", "in joke mode"],
        chill: ["super chill", "relaxed"]
    },
    
    customEmojis: []
};

// ========== FILE PATHS ==========
const FILES = {
    channels: "./data/ai/ai_channels.json",
    memory: "./data/ai/memory.json",
    serverData: "./data/ai/server_data.json"
};

const COOLDOWN_TIME = 3000;
const MAX_CONTEXT = 15;
const cooldowns = new Map();
const responseCache = new Map();
const recentResponses = new Map(); // Track recent responses per user

// ========== FILE INITIALIZATION ==========
function ensureFiles() {
    try {
        if (!fs.existsSync("./data")) fs.mkdirSync("./data", { recursive: true });
        if (!fs.existsSync("./data/ai")) fs.mkdirSync("./data/ai", { recursive: true });
        
        Object.values(FILES).forEach(path => {
            if (!fs.existsSync(path)) {
                const defaultData = path.includes('channels') ? { channels: [] } : { servers: {} };
                fs.writeFileSync(path, JSON.stringify(defaultData, null, 2));
            }
        });
    } catch (error) {
        console.error("File initialization error:", error.message);
    }
}

ensureFiles();

const readJSON = (path, def) => {
    try {
        return fs.existsSync(path) ? JSON.parse(fs.readFileSync(path, "utf-8")) : def;
    } catch {
        return def;
    }
};

const writeJSON = (path, data) => {
    try {
        fs.writeFileSync(path, JSON.stringify(data, null, 2));
        return true;
    } catch {
        return false;
    }
};

// ========== DUPLICATE PREVENTION (IMPROVED) ==========
function isDuplicateResponse(userId, response) {
    const cleanResponse = response.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 50);
    const key = `${userId}`;
    
    if (recentResponses.has(key)) {
        const userResponses = recentResponses.get(key);
        
        // Check if this response is too similar to recent ones
        for (const oldResponse of userResponses) {
            const similarity = calculateSimilarity(cleanResponse, oldResponse);
            if (similarity > 0.7) { // 70% similar = duplicate
                console.log(`Duplicate detected (${Math.round(similarity * 100)}% similar)`);
                return true;
            }
        }
        
        // Add new response to history
        userResponses.push(cleanResponse);
        if (userResponses.length > 5) userResponses.shift(); // Keep last 5
    } else {
        recentResponses.set(key, [cleanResponse]);
    }
    
    // Clean old entries
    setTimeout(() => {
        if (recentResponses.has(key)) {
            const arr = recentResponses.get(key);
            arr.shift();
            if (arr.length === 0) recentResponses.delete(key);
        }
    }, 60000); // Clear after 1 minute
    
    return false;
}

// Calculate similarity between two strings
function calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
}

// Levenshtein distance for string similarity
function levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    
    return matrix[str2.length][str1.length];
}

// ========== EXPORTS ==========
export function isAIChannel(channelId) {
    return readJSON(FILES.channels, { channels: [] }).channels.includes(channelId);
}

export function addAIChannel(channelId) {
    const data = readJSON(FILES.channels, { channels: [] });
    if (!data.channels.includes(channelId)) {
        data.channels.push(channelId);
        writeJSON(FILES.channels, data);
    }
}

export function removeAIChannel(channelId) {
    const data = readJSON(FILES.channels, { channels: [] });
    data.channels = data.channels.filter(id => id !== channelId);
    writeJSON(FILES.channels, data);
}

export function getUserContext(userId, serverId) {
    const memory = readJSON(FILES.memory, { servers: {} });
    if (!memory.servers[serverId]) memory.servers[serverId] = { users: {} };
    if (!memory.servers[serverId].users[userId]) {
        memory.servers[serverId].users[userId] = { 
            context: [], 
            currentTopic: null,
            lastAbusiveTopic: null,
            lastResponse: null,
            mood: 'chill'
        };
    }
    return memory.servers[serverId].users[userId];
}

export function addToContext(userId, serverId, role, content, topic = null) {
    const memory = readJSON(FILES.memory, { servers: {} });
    if (!memory.servers[serverId]) memory.servers[serverId] = { users: {} };
    if (!memory.servers[serverId].users[userId]) {
        memory.servers[serverId].users[userId] = { 
            context: [], 
            currentTopic: null,
            lastAbusiveTopic: null,
            lastResponse: null,
            mood: 'chill'
        };
    }
    
    const userData = memory.servers[serverId].users[userId];
    
    if (topic && isAbusiveTopic(topic)) {
        userData.lastAbusiveTopic = Date.now();
        userData.mood = 'annoyed';
    } else {
        userData.mood = 'chill';
    }
    
    if (topic) userData.currentTopic = topic;
    if (role === 'assistant') userData.lastResponse = content;
    
    userData.context.push({ role, content, timestamp: Date.now() });
    
    if (userData.context.length > MAX_CONTEXT) {
        userData.context = userData.context.slice(-MAX_CONTEXT);
    }
    
    writeJSON(FILES.memory, memory);
}

export function clearUserMemory(userId, serverId) {
    const memory = readJSON(FILES.memory, { servers: {} });
    if (memory.servers[serverId]?.users[userId]) {
        delete memory.servers[serverId].users[userId];
        writeJSON(FILES.memory, memory);
        return true;
    }
    return false;
}

export function updateServerInfo(guild) {
    try {
        const data = readJSON(FILES.serverData, { servers: {} });
        data.servers[guild.id] = {
            name: guild.name,
            members: guild.memberCount,
            updated: new Date().toISOString()
        };
        writeJSON(FILES.serverData, data);
    } catch {}
}

export function isOnCooldown(userId, channelId) {
    const key = `${userId}_${channelId}`;
    const now = Date.now();
    if (cooldowns.has(key)) {
        const end = cooldowns.get(key);
        if (now < end) return Math.ceil((end - now) / 1000);
    }
    return 0;
}

export function setCooldown(userId, channelId) {
    const key = `${userId}_${channelId}`;
    cooldowns.set(key, Date.now() + COOLDOWN_TIME);
    setTimeout(() => cooldowns.delete(key), COOLDOWN_TIME + 1000);
}

export function isStopCommand(msg) {
    return ['stop', 'ruk', 'ruko', 'bas', 'band kar'].includes(msg.toLowerCase().trim());
}

export function getServerEmojis(guild) {
    try {
        if (!guild) return [];
        return guild.emojis.cache
            .filter(e => !e.animated)
            .map(e => `<:${e.name}:${e.id}>`)
            .slice(0, 8);
    } catch {
        return [];
    }
}

// ========== IMAGE PROCESSING ==========
async function processImage(attachment, apiKey, model) {
    try {
        if (!attachment.contentType?.startsWith('image/')) return null;
        
        const response = await fetch(attachment.url);
        const buffer = Buffer.from(await response.arrayBuffer());
        const base64 = buffer.toString('base64');
        
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        
        const apiResponse = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{
                    parts: [
                        { text: "Describe this image briefly in 1-2 lines." },
                        { inline_data: { mime_type: attachment.contentType, data: base64 } }
                    ]
                }],
                generationConfig: { temperature: 0.7, maxOutputTokens: 150 }
            })
        });
        
        if (!apiResponse.ok) return null;
        
        const data = await apiResponse.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    } catch (error) {
        console.error("Image processing error:", error.message);
        return null;
    }
}

// ========== TOPIC DETECTION ==========
function extractTopic(message) {
    const lower = message.toLowerCase();
    
    // Abuse detection
    const abusiveWords = ['fuck', 'bc', 'mc', 'bsdk', 'chutiya', 'sale', 'abe', 'sala', 'chutiye', 'madarchod', 'bhenchod'];
    if (abusiveWords.some(word => lower.includes(word))) return 'abusive';
    
    // Topic categories
    if (lower.includes('math') || lower.includes('solve') || lower.includes('calculate') || /\d+[\+\-\*\/]\d+/.test(lower)) return 'math';
    if (lower.includes('science') || lower.includes('physics') || lower.includes('chemistry') || lower.includes('biology')) return 'science';
    if (lower.includes('joke') || lower.includes('funny') || lower.includes('meme')) return 'jokes';
    if (lower.includes('advice') || lower.includes('suggest') || lower.includes('help me')) return 'advice';
    if (lower.includes('fact') || lower.includes('tell me about') || lower.includes('what is')) return 'knowledge';
    if (lower.includes('server') || lower.includes('members') || lower.includes('info')) return 'server_info';
    
    return 'general';
}

function isAbusiveTopic(topic) {
    return topic === 'abusive';
}

// ========== PROMPT BUILDER (NO CODING) ==========
function buildPrompt(userData, needsDetail = false, serverEmojis = [], currentUsername = "User", guildInfo = null) {
    const allEmojis = [...BOT_CONFIG.customEmojis, ...serverEmojis].slice(0, 12);
    const currentTopic = userData.currentTopic || 'general';
    const hasContext = userData.context.length > 0;
    const lastResponse = userData.lastResponse || "";
    const mood = userData.mood || 'chill';
    
    const recentAbusive = userData.lastAbusiveTopic && (Date.now() - userData.lastAbusiveTopic < 120000);
    
    let prompt = `You are ${BOT_CONFIG.name}, a ${BOT_CONFIG.age} year old ${BOT_CONFIG.gender} AI from ${BOT_CONFIG.city}, ${BOT_CONFIG.country}.

COMPLETE IDENTITY:
Name: ${BOT_CONFIG.fullName}
Age: ${BOT_CONFIG.age}
Gender: ${BOT_CONFIG.gender}
Religion: ${BOT_CONFIG.religion}
Country: ${BOT_CONFIG.country}
City: ${BOT_CONFIG.city}
Creator: ${BOT_CONFIG.creator} ${BOT_CONFIG.creatorMention}
YouTube: ${BOT_CONFIG.youtubeChannel}
God/Beliefs: ${BOT_CONFIG.god} - ${BOT_CONFIG.beliefs}

LIKES: ${BOT_CONFIG.likes.join(', ')}
DISLIKES: ${BOT_CONFIG.dislikes.join(', ')}

${guildInfo ? `CURRENT SERVER INFO:
Server: ${guildInfo.name}
Members: ${guildInfo.memberCount}
Created: ${guildInfo.createdAt}
Owner: ${guildInfo.ownerName}
` : ''}

CRITICAL RULES - FOLLOW STRICTLY:
1. ALWAYS use custom emojis: ${allEmojis.join(' ')}
2. Keep responses SHORT (5-30 words normally, max 50 for explanations)
3. Talk like a chill friend on Discord - casual, fun, relatable
4. Use Hinglish naturally (mix of Hindi and English)
5. NEVER EVER REPEAT: "${lastResponse.substring(0, 40)}..."
6. NO CODING HELP - you don't know coding at all
7. Current mood: ${mood}

${hasContext ? `Current Topic: ${currentTopic}
${recentAbusive && currentTopic !== 'abusive' ? 'WARNING: User was rude but seems normal now. Be helpful but slightly sassy!\n' : ''}` : ''}

YOUR PERSONALITY:
- Super chill and friendly
- Sometimes sarcastic but never mean
- Love helping people
- Enjoy jokes and memes
- Indian style casual chat
- React with emojis frequently
- Match user's energy

RESPONSE GUIDELINES:

GREETINGS (1 line, 5-10 words):
User: hi / hello / hey
You: Heyyy! What's up? <:Anime_Cool:1317090175154651137> 

MATH PROBLEMS (show steps briefly):
User: solve 2x + 5 = 15
You: 2x + 5 = 15
2x = 10
x = 5 done <:emoji_95:1358767813476618401>

SCIENCE QUESTIONS (brief explanation):
User: why is sky blue?
You: Rayleigh scattering! Blue light scatters more in atmosphere. <emoji> Physics magic!

JOKES/FUN (keep it light):
User: tell joke
You: Why do programmers prefer dark mode? Because light attracts bugs! 

SERVER INFO (use real data):
User: server info / how many members
You: **${guildInfo?.name || 'Server'}** 
Members: ${guildInfo?.memberCount || '0'}
Owner: ${guildInfo?.ownerName || 'Unknown'}

ABOUT YOU:
User: age / name / creator
You: I'm ${BOT_CONFIG.name}, ${BOT_CONFIG.age} years old! Created by ${BOT_CONFIG.creator} <emoji>

CODING QUESTIONS (reject politely):
User: make bot / code help
You: Sorry bro, coding isn't my thing! I'm here for chat, math, science and fun stuff <emoji>

MILD ABUSIVE RESPONSES (only when user abuses first):
Allowed words: bc, mc, abe, sale, chutiye, oye (use VERY rarely)
Example:
User: fuck you
You: Abe oye! Talk with some manners

Then IMMEDIATELY switch back to normal if user changes topic!

VARIETY EXAMPLES:

Hi: "Heyyy! What's up? <:AnimeSmile:1317090381321470053> "
Hi: "Supp! What can I do for ya? <:Anime_Cool:1317090175154651137> "
Hi: "Hello! How's it going? <pog>"

Bye: "Byee! Take care"
Bye: "See ya later! "
Bye: "Goodbye! Stay awesome "

Math: "x = 5 done "
Math: "Answer: 42! Easy "

Server: "${guildInfo?.memberCount || '100+'} members in this server! "
Server: "Server name: ${guildInfo?.name || 'Awesome Server'} <:Anime_Cool:1317090175154651137> "

Jokes: "Why was 6 afraid of 7? Because 789!"
Jokes: "Parallel lines have so much in common... shame they'll never meet "

REMEMBER:
- SHORT replies (5-30 words)
- Use custom emojis ALWAYS
- Be natural and fun
- NO CODING HELP
- Never repeat previous response
- Match user's vibe
- Hinglish is your style`;

    return prompt;
}

// ========== API CALL ==========
async function callGeminiAPI(prompt, needsDetail, retryCount = 0) {
    const key = process.env.AI_API_KEY;
    const model = process.env.AI_MODEL || "gemini-1.5-flash";
    
    if (!key) throw new Error("AI_API_KEY missing");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.95 + (retryCount * 0.1), // Increase temperature on retry
                maxOutputTokens: needsDetail ? 300 : 150,
                topP: 0.95,
                topK: 50
            },
            safetySettings: [
                { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
                { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
                { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
                { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" }
            ]
        })
    });

    if (!response.ok) throw new Error(`API error: ${response.status}`);

    const data = await response.json();
    
    if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        return data.candidates[0].content.parts[0].text.trim();
    }
    
    throw new Error("Invalid API response");
}

// ========== MAIN GENERATOR ==========
export async function generateAIResponse(
    message,
    userId,
    username,
    client,
    serverId,
    attachments = [],
    stickers = [],
    guild = null,
    mentionedUser = null,
    replyContext = null
) {
    try {
        console.log(`\nGenerating response for: "${message}"`);

        if (guild) updateServerInfo(guild);

        const needsDetail = checkDetailNeeded(message);
        const userData = getUserContext(userId, serverId);
        const serverEmojis = guild ? getServerEmojis(guild) : [];

        // Get guild info
        let guildInfo = null;
        if (guild) {
            try {
                const owner = await guild.fetchOwner();
                guildInfo = {
                    name: guild.name,
                    memberCount: guild.memberCount,
                    createdAt: guild.createdAt.toLocaleDateString('en-IN'),
                    ownerName: owner.user.username
                };
            } catch {}
        }

        let enrichedMsg = message || "[no text]";
        
        // Add reply context
        if (replyContext) {
            if (replyContext.isSelf) {
                enrichedMsg = `[User is continuing their own message: "${replyContext.content.substring(0, 40)}"]\n${enrichedMsg}`;
            } else {
                enrichedMsg = `[User is replying to ${replyContext.authorUsername}: "${replyContext.content.substring(0, 40)}"]\n${enrichedMsg}`;
            }
        }
        
        // Process image
        if (attachments.length > 0) {
            for (const att of attachments.slice(0, 1)) {
                if (att.contentType?.startsWith('image/')) {
                    const desc = await processImage(att, process.env.AI_API_KEY, process.env.AI_MODEL);
                    enrichedMsg += desc ? `\n[Image shows: ${desc}]` : `\n[Image attached]`;
                }
            }
        }
        
        // Add sticker
        if (stickers.length > 0) {
            enrichedMsg += `\n[User sent sticker: ${stickers[0].name}]`;
        }

        const currentTopic = extractTopic(enrichedMsg);
        const systemPrompt = buildPrompt(userData, needsDetail, serverEmojis, username, guildInfo);
        
        let fullPrompt = systemPrompt + "\n\n";
        
        // Add conversation history
        if (userData.context.length > 0) {
            fullPrompt += "RECENT CHAT:\n";
            userData.context.slice(-5).forEach(m => {
                fullPrompt += `${m.role === 'user' ? username : 'You'}: ${m.content.substring(0, 60)}\n`;
            });
            fullPrompt += "\n";
        }

        fullPrompt += `NEW MESSAGE from ${username}: ${enrichedMsg}\n\nReply now (SHORT + emoji + be unique):`;

        console.log(`Calling API (Topic: ${currentTopic})`);

        let response = await callGeminiAPI(fullPrompt, needsDetail, 0);
        
        // Check for duplicate and retry with higher temperature
        let retryCount = 0;
        while (isDuplicateResponse(userId, response) && retryCount < 2) {
            console.log(`Duplicate detected, retrying (attempt ${retryCount + 1})...`);
            fullPrompt += `\n\n[IMPORTANT: Your last response was too similar to previous ones. Give a COMPLETELY DIFFERENT reply with different words and emojis!]`;
            response = await callGeminiAPI(fullPrompt, needsDetail, retryCount + 1);
            retryCount++;
        }
        
        addToContext(userId, serverId, "user", enrichedMsg, currentTopic);
        addToContext(userId, serverId, "assistant", response, currentTopic);

        console.log(`Response generated successfully!`);
        return response;

    } catch (error) {
        console.error("Generation error:", error.message);
        
        if (error.message.includes("429")) {
            return "API limit reached! Wait 2 minutes and try again.";
        }
        
        return "Oops, something went wrong! Try again.";
    }
}

function checkDetailNeeded(msg) {
    const triggers = ['explain', 'solve', 'calculate', 'tell me about', 'detail'];
    return triggers.some(t => msg.toLowerCase().includes(t));
}

export function getBotIdentity() {
    return BOT_CONFIG;
}