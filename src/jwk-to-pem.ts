import * as jose from 'node-jose';
import * as fs from 'fs';

async function convertJwkToPem() {
  const jwk = JSON.parse(fs.readFileSync('C:\\Users\\q8507\\OneDrive\\桌面\\code\\lineBot\\privateKey.json', 'utf8'));

  const key = await jose.JWK.asKey(jwk, 'json');

  const pem = key.toPEM(true);

  fs.writeFileSync('C:\\Users\\q8507\\OneDrive\\桌面\\code\\lineBot\\private_key.pem', pem);

  console.log('Successfully converted JWK to PEM and saved as private_key.pem');
}

convertJwkToPem();
