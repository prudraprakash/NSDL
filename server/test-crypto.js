const CryptoJS = require('crypto-js');
const axios = require('axios');

async function testCrypto() {
  const sKeyBase64 = "a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU=";
  const passKey = "QC62FQKXT2DQTO43LMWH5A44UKVPQ7LK5Y6HVHRQ3XTIKLDTB6HA";
  
  const payload = {
    grant_type: "password",
    username: "ops_maker",
    password: "TestIserveu@2026"
  };

  const payloadStr = JSON.stringify(payload);
  
  // Try AES-256-ECB using the base64 sKey
  const keyBuffer = CryptoJS.enc.Base64.parse(sKeyBase64);
  
  const encrypted = CryptoJS.AES.encrypt(payloadStr, keyBuffer, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7
  }).toString();

  const finalPayload = {
    RequestData: encrypted
  };

  console.log("Encrypted Payload:", finalPayload);

  try {
    const res = await axios.post('https://services-encr.iserveu.online/dev/nsdlab-internal/user-authorization/user/login', finalPayload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Basic bnNkbGFiLWludGVybmFsLWNsaWVudDpuc2RsYWItaW50ZXJuYWwtcGFzc3dvcmQ=',
        'User-Agent': 'Web',
        'Geo-Location': Buffer.from('latitude:0,longitude:0').toString('base64'),
        'pass_key': passKey
      }
    });
    console.log("Success! Data:", res.data);
  } catch (err) {
    if (err.response) {
      console.error("API Error Status:", err.response.status);
      console.error("API Error Data:", err.response.data);
    } else {
      console.error("Network / Other Error:", err.message);
    }
  }
}

testCrypto();
