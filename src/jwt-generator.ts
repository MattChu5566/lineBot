import * as jwt from 'jsonwebtoken';
import * as fs from 'fs';
import axios from 'axios';
import qs from 'qs';
import * as dotenv from 'dotenv';

dotenv.config();

// --- Please replace these values with your own ---
const privateKeyPath = './private_key.pem'; // Replace with the actual path to your private key file
const channelId = '2007899800'; // Replace with your Channel ID
const keyId = '136db8ff-5a1a-4278-89bf-18bb9c8086b4'; // Replace with your Key ID (kid)
// -----------------------------------------------------

async function generateAndPostJwt() {
  // Read the private key from the file
  const privateKey = fs.readFileSync(privateKeyPath, 'utf8');

  // Set the JWT payload
  const payload = {
    iss: channelId,
    sub: channelId,
    aud: 'https://api.line.me/',
    exp: Math.floor(new Date().getTime() / 1000) + 60 * 30, // 30 minutes expiration
    token_exp: 60 * 60 * 24 * 30, // 30 days expiration for the access token
  };

  // Set the JWT header
  const header = {
    alg: 'RS256',
    typ: 'JWT',
    kid: keyId,
  };

  // Sign the JWT
  const token = jwt.sign(payload, privateKey, { header });

  // console.log('Generated JWT:');
  // console.log(token);

  // Post the JWT to the LINE API
  const data = {
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    client_assertion_type:
      'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
    client_assertion: token,
  };

  const options = {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    data: qs.stringify(data),
    url: 'https://api.line.me/oauth2/v2.1/token',
  };

  try {
    const response = await axios(options);
    console.log('\nAccess Token Response:');
    console.log(response.data);
  } catch (error) {
    console.error('\nError getting access token:');
    if (axios.isAxiosError(error)) {
      console.error(error.response?.data ?? error.message);
    } else {
      console.error(error);
    }
  }
}

generateAndPostJwt();
