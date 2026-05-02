const axios = require('axios');
const fs = require('fs');
require('dotenv').config();

const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET;

/**
 * Refreshes the Naver Access Token using the Refresh Token
 */
async function refreshAccessToken() {
    const refreshToken = process.env.NAVER_REFRESH_TOKEN;
    if (!refreshToken) {
        throw new Error("No refresh token found. Please run auth_server.js first.");
    }

    const url = `https://nid.naver.com/oauth2.0/token?grant_type=refresh_token&client_id=${NAVER_CLIENT_ID}&client_secret=${NAVER_CLIENT_SECRET}&refresh_token=${refreshToken}`;

    try {
        const response = await axios.get(url);
        const { access_token } = response.data;
        
        if (access_token) {
            // Update .env file (Note: In a real app, use a database or a better storage)
            updateEnvFile('NAVER_ACCESS_TOKEN', access_token);
            process.env.NAVER_ACCESS_TOKEN = access_token;
            return access_token;
        }
    } catch (error) {
        console.error('Error refreshing token:', error.response ? error.response.data : error.message);
        throw error;
    }
}

/**
 * Posts content to Naver Blog
 */
async function postToNaverBlog(title, content) {
    let accessToken = process.env.NAVER_ACCESS_TOKEN;

    const url = 'https://openapi.naver.com/blog/writePost.json';
    const headers = {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/x-www-form-urlencoded'
    };

    const data = new URLSearchParams({
        header: title,
        contents: content
    });

    try {
        let response = await axios.post(url, data, { headers });
        return response.data;
    } catch (error) {
        // If token expired, try to refresh and retry once
        if (error.response && error.response.status === 401) {
            console.log('Access token expired, refreshing...');
            accessToken = await refreshAccessToken();
            headers['Authorization'] = `Bearer ${accessToken}`;
            const retryResponse = await axios.post(url, data, { headers });
            return retryResponse.data;
        }
        console.error('Error posting to blog:', error.response ? error.response.data : error.message);
        throw error;
    }
}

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

module.exports = { postToNaverBlog };
