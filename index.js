const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');

const client = new Client({
    authStrategy: new LocalAuth()
});

const API_URL = 'http://localhost:8000';

const sessions = {};


async function apiPost(endpoint, data, token = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await axios.post(`${API_URL}${endpoint}`, data, { headers });
    return res.data;
}

async function apiGet(endpoint, token) {
    const headers = { Authorization: `Bearer ${token}` };
    const res = await axios.get(`${API_URL}${endpoint}`, { headers });
    return res.data;
}

function isLoggedIn(phone) {
    return !!sessions[phone];
}

client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('Client is ready!');
});

client.on('message', async (message) => {
    const body = message.body.trim();
    const lower = body.toLowerCase();
    const phone = message.from; 

    try {
        
        if (lower.startsWith('!register ')) {
            const password = body.split(' ').slice(1).join(' ');
            if (!password) {
                return await message.reply('Example: !register YOUR_PASSWORD');
            }

            const data = await apiPost('/register', {
                phone_number: phone,
                password: password,
            });

            if (data.success) {
                sessions[phone] = data.token;
                await message.reply(
                    `${data.message}\nYou are now logged in automatically.`
                );
            } else {
                await message.reply(`Registration failed: ${data.message}`);
            }
            return;
        }

        if (lower.startsWith('!login ')) {
            const password = body.split(' ').slice(1).join(' ');
            if (!password) {
                return await message.reply('Usage: !login YOUR_PASSWORD');
            }

            const data = await apiPost('/login', {
                phone_number: phone,
                password: password,
            });

            if (data.success) {
                sessions[phone] = data.token;
                await message.reply(data.message);
            } else {
                await message.reply(`Login failed: ${data.message}`);
            }
            return;
        }
        if (lower === '!logout') {
            if (isLoggedIn(phone)) {
                delete sessions[phone];
                await message.reply('You have been logged out.');
            } else {
                await message.reply('You are not logged in.');
            }
            return;
        }

        const requiresLogin = [
            'ping',
            'que',
            '!cypher',
            '!decypher',
            '!8ball',
        ];
        const needsAuth = requiresLogin.some((cmd) => lower.startsWith(cmd));

        if (needsAuth && !isLoggedIn(phone)) {
            await message.reply(
                'You must be logged in to use this command.\n' +
                'Use !register PASSWORD to create an account\n' +
                'or !login PASSWORD to log in.'
            );
            return;
        }

        if (needsAuth) {
            try {
                await apiGet('/session', sessions[phone]);
            } catch {
                delete sessions[phone];
                await message.reply(
                    'Your session has expired. Please !login again.'
                );
                return;
            }
        }

        if (lower === 'ping') {
            await message.reply('pong');
            return;
        }

        if (lower === 'que') {
            const url =
                'https://images7.memedroid.com/images/UPLOADED574/625f4dd6290b4.jpeg';
            try {
                const media = await MessageMedia.fromUrl(url);
                await client.sendMessage(message.from, media, {
                    sendMediaAsSticker: true,
                    stickerAuthor: 'yo',
                    stickerName: 'sticker',
                });
            } catch (error) {
                console.error('Error sending sticker:', error);
            }
            return;
        }

        // ── !8ball QUESTION ──────────────────────────────
        if (lower.startsWith('!8ball')) {
            const question = body.slice(6).trim();
            if (!question) {
                await message.reply('Usage: !8ball YOUR QUESTION\nExample: !8ball Will I pass my exam?');
                return;
            }
            const answers = [
                'Yes, absolutely!',
                'No way, forget about it.',
                'Maybe... the stars are unclear.',
                'Without a doubt!',
                'My sources say no.',
                'Ask again later, I\'m eating tacos.',
                'It is certain!',
                'Don\'t count on it.',
                'Cannot predict now... Mercury is in retrograde.',
                'Yes, but only if you believe hard enough.',
                'Outlook not so good.',
                'Reply hazy, try again.',
                'Signs point to yes!',
                'Very doubtful.',
                'You may rely on it!',
                'Concentrate and ask again.',
                'Better not tell you now... it\'s too scary.',
                'The universe says: "meh".',
                'As sure as tacos are delicious!',
                'Not in a million years.',
            ];
            const answer = answers[Math.floor(Math.random() * answers.length)];
            await message.reply(`*Magic 8-Ball*\n\nQuestion: ${question}\n\n${answer}`);
            return;
        }

        if (lower.startsWith('!cypher ')) {
            const parts = body.split(' ');
            if (parts.length >= 3) {
                const shift = parseInt(parts[parts.length - 1]);
                const text = parts.slice(1, parts.length - 1).join(' ');

                if (!isNaN(shift) && shift >= 0) {
                    const data = await apiPost(
                        '/cipher',
                        { text, shift },
                        sessions[phone]
                    );
                    await message.reply(data.result);
                } else {
                    await message.reply(
                        'Error: The shift number must be a positive integer.\n' +
                        'Usage: !cypher TEXT SHIFT\nExample: !cypher HELLO WORLD 3'
                    );
                }
            } else {
                await message.reply(
                    'Usage: !cypher TEXT SHIFT\nExample: !cypher HELLO WORLD 3'
                );
            }
            return;
        }

        if (lower.startsWith('!decypher ')) {
            const parts = body.split(' ');
            if (parts.length >= 3) {
                const shift = parseInt(parts[parts.length - 1]);
                const text = parts.slice(1, parts.length - 1).join(' ');

                if (!isNaN(shift) && shift >= 0) {
                    const data = await apiPost(
                        '/decipher',
                        { text, shift },
                        sessions[phone]
                    );
                    await message.reply(data.result);
                } else {
                    await message.reply(
                        'Error: The shift number must be a positive integer.\n' +
                        'Usage: !decypher TEXT SHIFT\nExample: !decypher KHOOR ZRUOG 3'
                    );
                }
            } else {
                await message.reply(
                    'Usage: !decypher TEXT SHIFT\nExample: !decypher KHOOR ZRUOG 3'
                );
            }
            return;
        }
    } catch (error) {
        console.error('Error handling message:', error.message);
        await message.reply('An error occurred. Please try again later.');
    }
});

client.initialize();