const express = require('express');
const axios = require('axios');
const fs = require('fs');
require('dotenv').config();

const app = express();
const port = 3000;

const CLIENT_ID = process.env.NAVER_CLIENT_ID;
const CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET;
const REDIRECT_URI = encodeURI('http://localhost:3000/callback');

app.get('/', (req, res) => {
    const state = "random_state_string";
    const authUrl = `https://nid.naver.com/oauth2.0/authorize?response_type=code&client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}&state=${state}`;
    res.send(`<a href="${authUrl}">네이버 로그인하여 권한 승인하기</a>`);
});

app.get('/callback', async (req, res) => {
    const { code, state } = req.query;

    if (!code) {
        return res.send('인증 실패: code가 없습니다.');
    }

    const tokenUrl = `https://nid.naver.com/oauth2.0/token?grant_type=authorization_code&client_id=${CLIENT_ID}&client_secret=${CLIENT_SECRET}&redirect_uri=${REDIRECT_URI}&code=${code}&state=${state}`;

    try {
        const response = await axios.get(tokenUrl);
        const { access_token, refresh_token } = response.data;

        if (access_token && refresh_token) {
            updateEnvFile('NAVER_ACCESS_TOKEN', access_token);
            updateEnvFile('NAVER_REFRESH_TOKEN', refresh_token);
            res.send('<h1>인증 성공!</h1><p>토큰이 .env 파일에 저장되었습니다. 이제 이 서버를 종료하고 봇을 실행하세요.</p>');
        } else {
            res.send('토큰 발급 실패: ' + JSON.stringify(response.data));
        }
    } catch (error) {
        console.error(error);
        res.status(500).send('에러 발생: ' + error.message);
    }
});

function updateEnvFile(key, value) {
    const envPath = './.env';
    let envContent = fs.readFileSync(envPath, 'utf8');
    const regex = new RegExp(`^${key}=.*`, 'm');
    
    if (regex.test(envContent)) {
        envContent = envContent.replace(regex, `${key}=${value}`);
    } else {
        envContent += `\n${key}=${value}`;
    }
    
    fs.writeFileSync(envPath, envContent);
}

app.listen(port, () => {
    console.log(`인증 서버가 http://localhost:${port} 에서 실행 중입니다.`);
});
