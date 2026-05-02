const { Client, GatewayIntentBits } = require('discord.js');
require('dotenv').config();
const { postToNaverBlog } = require('./naver_api');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const PREFIX = '!블로그';

client.once('ready', () => {
    console.log(`봇 로그인 성공: ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    // 인사 응답 추가
    const greetings = ['안녕', '안녕하세요', '반가워', '하이', 'hi', 'hello'];
    if (greetings.some(g => message.content.toLowerCase().includes(g)) && !message.content.startsWith(PREFIX)) {
        return message.reply(`안녕하세요! **${message.author.username}**님, 네이버 블로그 자동 업로드 봇입니다. 😊\n글을 올리시려면 \`!블로그 제목 | 내용\` 명령어를 사용해 주세요!`);
    }

    if (!message.content.startsWith(PREFIX)) return;

    // 명령어 형식: !블로그 [제목] | [내용]
    const args = message.content.slice(PREFIX.length).trim().split('|');
    
    if (args.length < 2) {
        return message.reply('올바른 형식을 사용해 주세요: `!블로그 제목 | 내용`');
    }

    const title = args[0].trim();
    const content = args[1].trim();

    const loadingMsg = await message.reply('⏳ 네이버 블로그에 업로드 중입니다...');

    try {
        const result = await postToNaverBlog(title, content);
        
        if (result.message && result.message.status === '200') {
            await loadingMsg.edit(`✅ 성공적으로 업로드되었습니다!\n🔗 URL: ${result.message.result.url}`);
        } else {
            await loadingMsg.edit(`❌ 업로드 실패: ${JSON.stringify(result)}`);
        }
    } catch (error) {
        console.error(error);
        await loadingMsg.edit(`❌ 에러가 발생했습니다: ${error.message}`);
    }
});

client.login(process.env.DISCORD_TOKEN);
