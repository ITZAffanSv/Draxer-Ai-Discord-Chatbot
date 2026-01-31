*#)> 🤖 Draxer AI Bot

Advanced AI-Powered Discord Bot with Vision, Memory & Multi-Language Support

------------------------------------------------------------

📖 About

Draxer AI ek advanced Discord bot hai jo Google Gemini AI se powered hai.
Isme conversation memory, image recognition aur English/Hindi/Hinglish support hai.
Discord.js v14 me banaya gaya hai.

Key Highlights:
- Smart Memory System
- Vision AI (Image Analysis)
- Multi-Language Support
- Custom Emojis
- Fast Responses
- Privacy Focused

------------------------------------------------------------

✨ Features

AI Capabilities:
- Contextual Conversations
- Image Analysis
- Code Assistant
- Memory Management (15 messages)
- Topic Tracking
- Reply Message Understanding

Customization:
- Bot Identity change kar sakte ho
- Custom server emojis supported
- Language auto-detect
- Short ya detailed responses set kar sakte ho

Advanced Features:
- Per user memory
- AI enabled channels
- Attachments support (Image/Video)
- Sticker recognition
- Cooldowns
- Error recovery
- Typing indicator

------------------------------------------------------------

📁 Project Structure

tuzhi-ai/
 commands/ai/
   activate.js
   deactivate.js
   img.js
   clear-memory.js
 events/
   messageCreate.js
 utils/
   aiHandler.js
 data/ai/
   ai_channels.json
   memory.json
   server_data.json
 index.js
 package.json
 .env
 README.md

------------------------------------------------------------

💬 Commands

/activate → Enable AI in channel  
/deactivate → Disable AI  
/clear-memory → Clear your AI memory  
/img → Generate image  

Examples:
 /activate channel:#general
 /clear-memory
 /ai-test message:"hello"

------------------------------------------------------------

⚙️ Configuration

utils/aiHandler.js me BOT_CONFIG edit karo:

name, age, location, creator, youtubeChannel, expertise, customEmojis

AI Models:
 gemini-1.5-flash (best free)
 gemini-1.5-pro (better)
 gemini-2.0-flash-exp (experimental)

Memory Settings:
 MAX_CONTEXT = 15
 COOLDOWN_TIME = 3000

------------------------------------------------------------

🎨 Customization Guide

Custom Emojis add:
 <emoji_here>

Personality change:
 personality: "friendly, helpful"

Response length:
 MAX_CONTEXT = 5 (short)
 MAX_CONTEXT = 20 (detailed)

------------------------------------------------------------

🔧 Advanced Features

Image Recognition:
 Images ko analyze karke explain karta hai.

Memory System:
 Per user memory, topic tracking, reply understanding.

------------------------------------------------------------

📊 Performance

Response time: 2 sec  
Memory usage: 50–100MB  
Handles many users  
99.9% uptime (proper hosting)

------------------------------------------------------------

🐛 Troubleshooting

Bot not responding:
 1. API key check karo
 2. Console errors dekho

API limit over:
 1. 1-2 minute wait
 2. New API key lo
 3. .env me update karo

Memory not working:
 1. data/ai folder check karo
 2. memory.json permissions
 3. /clear-memory run karo

------------------------------------------------------------

📞 Support

YouTube: Draxer PlaYz  
Discord Server: https://discord.gg/dV86nyfMFt  
GitHub Issues: TuZhi-Ai/issues  

------------------------------------------------------------

Made with ❤️ by DraxerPlaYz
© 2024 TuZhi Codes. All rights reserved."# Draxer-Ai-Discord-Chatbot" 
