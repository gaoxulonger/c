// Zepp Life Steps API - Vercel Serverless Function
// Use only built-in Node.js modules, no external dependencies

const https = require('https');
const querystring = require('querystring');

// Huami API endpoints
const HUAMI_API = {
  registrations: 'https://api-user.huami.com/registrations',
  login: 'https://account.huami.com/v2/client/login',
  appTokens: 'https://account-cn.huami.com/v1/client/app_tokens',
  data: 'https://api-mifit.huami.com/v1/data/band_data.json'
};

const USER_AGENT = 'MiFit/6.3.5 (iPhone; iOS 14.0.1; Scale/2.00)';

// Helper: make HTTPS request
function makeRequest(options, postData) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        // Handle redirect
        if ([301, 302, 303, 307, 308].includes(res.statusCode)) {
          return resolve({ statusCode: res.statusCode, headers: res.headers, body: data });
        }
        try {
          resolve({ statusCode: res.statusCode, headers: res.headers, body: JSON.parse(data) });
        } catch (e) {
          resolve({ statusCode: res.statusCode, headers: res.headers, body: data });
        }
      });
    });
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

// Step 1: Get access code
async function getAccessCode(account, password) {
  const isEmail = /@/.test(account);
  const user = isEmail ? account : `+86${account}`;

  const postData = querystring.stringify({
    client_id: 'HuaMi',
    password: password,
    redirect_uri: 'https://s3-us-west-2.amazonaws.com/hm-registration/successsignin.html',
    token: 'access'
  });

  const urlObj = new URL(`${HUAMI_API.registrations}/${encodeURIComponent(user)}/tokens`);

  const options = {
    hostname: urlObj.hostname,
    port: 443,
    path: urlObj.pathname + urlObj.search,
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      'User-Agent': USER_AGENT,
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const response = await makeRequest(options, postData);

  // Check for redirect
  if (response.statusCode === 302 || response.statusCode === 301) {
    const location = response.headers.location;
    if (location) {
      const match = location.match(/access=([^&]+)/);
      if (match) return { code: match[1], user };
    }
  }

  throw new Error('Login failed: Cannot get access code');
}

// Step 2: Get login token
async function getLoginToken(code, account) {
  const isEmail = /@/.test(account);

  const postData = querystring.stringify({
    app_name: 'com.xiaomi.hm.health',
    app_version: '4.6.0',
    code: code,
    country_code: 'CN',
    device_id: '2C8B4939-0CCD-4E94-8CBA-CB8EA6E613A1',
    device_model: 'phone',
    grant_type: 'access_token',
    third_name: isEmail ? 'email' : 'huami_phone'
  });

  const urlObj = new URL(HUAMI_API.login);

  const options = {
    hostname: urlObj.hostname,
    port: 443,
    path: urlObj.pathname + urlObj.search,
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      'User-Agent': USER_AGENT,
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const response = await makeRequest(options, postData);

  if (!response.body || !response.body.token_info) {
    throw new Error('Get login token failed');
  }

  return {
    loginToken: response.body.token_info.login_token,
    userId: response.body.token_info.user_id
  };
}

// Step 3: Get app token
async function getAppToken(loginToken) {
  const url = `${HUAMI_API.appTokens}?app_name=com.xiaomi.hm.health&dn=api-user.huami.com%2Capi-mifit.huami.com%2Capp-analytics.huami.com&login_token=${loginToken}`;

  const urlObj = new URL(url);

  const options = {
    hostname: urlObj.hostname,
    port: 443,
    path: urlObj.pathname + urlObj.search,
    method: 'GET',
    headers: {
      'User-Agent': USER_AGENT
    }
  };

  const response = await makeRequest(options);

  if (!response.body || !response.body.token_info) {
    throw new Error('Get app token failed');
  }

  return response.body.token_info.app_token;
}

// Step 4: Upload steps
async function uploadSteps(userId, appToken, steps) {
  const today = new Date().toISOString().split('T')[0];

  // Simple step data
  const stepData = {
    data_hr: '/',
    date: today,
    data: [{
      start: 0,
      stop: 1439,
      value: Buffer.from(steps.toString()).toString('base64').substring(0, 8)
    }]
  };

  const dataJson = JSON.stringify([stepData]);
  const dataBase64 = Buffer.from(dataJson).toString('base64');

  const postData = querystring.stringify({
    userid: userId,
    today: today,
    data: dataBase64,
    app_token: appToken
  });

  const urlObj = new URL(HUAMI_API.data);

  const options = {
    hostname: urlObj.hostname,
    port: 443,
    path: urlObj.pathname + urlObj.search,
    method: 'POST',
    headers: {
      'User-Agent': USER_AGENT,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const response = await makeRequest(options, postData);
  return response.body;
}

// Main handler
module.exports = async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 200;
    res.end();
    return;
  }

  try {
    // Parse body
    let body = {};
    if (req.method === 'POST') {
      if (req.body) {
        body = req.body;
      } else {
        // Manually parse body
        const chunks = [];
        await new Promise((resolve) => {
          req.on('data', chunk => chunks.push(chunk));
          req.on('end', resolve);
        });
        try {
          body = JSON.parse(Buffer.concat(chunks).toString());
        } catch (e) {
          body = {};
        }
      }
    } else {
      body = req.query || {};
    }

    const { account, password, steps } = body;

    if (!account || !password || !steps) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        success: false,
        message: 'Missing required parameters: account, password, steps'
      }));
      return;
    }

    const stepsNum = parseInt(steps);
    if (isNaN(stepsNum) || stepsNum < 0 || stepsNum > 98800) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        success: false,
        message: 'Steps must be between 0 and 98800'
      }));
      return;
    }

    console.log(`Processing for account: ${account}`);

    const { code, user } = await getAccessCode(account, password);
    console.log(`Got access code for ${user}`);

    const { loginToken, userId } = await getLoginToken(code, account);
    console.log(`Got login token for user ${userId}`);

    const appToken = await getAppToken(loginToken);
    console.log(`Got app token`);

    const result = await uploadSteps(userId, appToken, stepsNum);
    console.log(`Upload result:`, result);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      success: true,
      message: `Successfully updated steps to ${stepsNum}`,
      data: { userId, steps: stepsNum }
    }));

  } catch (error) {
    console.error(`Error:`, error.message);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      success: false,
      message: error.message
    }));
  }
};
