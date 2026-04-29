const CryptoJS = require('crypto-js');
const axios = require('axios');

async function testCrypto() {
  const sKeyBase64 = "a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU=";
  const passKey = "QC62FQKXT2DQTO43LMWH5A44UKVPQ7LK5Y6HVHRQ3XTIKLDTB6HA";
  
  const payloadStr = JSON.stringify({
    grant_type: "password",
    username: "ops_maker",
    password: "TestIserveu@2026"
  });

  const key = CryptoJS.enc.Base64.parse(sKeyBase64);
  const iv = CryptoJS.lib.WordArray.random(16);

  const encrypted = CryptoJS.AES.encrypt(payloadStr, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  // CryptoJS encrypted.ciphertext is WordArray
  // We need to concat IV + Ciphertext
  const combined = iv.clone().concat(encrypted.ciphertext);
  const finalBase64 = CryptoJS.enc.Base64.stringify(combined);

  console.log("Final Base64:", finalBase64);

  try {
    const res = await axios.post('https://services-encr.iserveu.online/dev/nsdlab-internal/user-authorization/user/login', { RequestData: finalBase64 }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Basic bnNkbGFiLWludGVybmFsLWNsaWVudDpuc2RsYWItaW50ZXJuYWwtcGFzc3dvcmQ=',
        'User-Agent': 'Web',
        'Geo-Location': Buffer.from('latitude:0,longitude:0').toString('base64'),
        'pass_key': passKey
      }
    });
    console.log(`Success! Status:`, res.status);
    console.log("Raw Response Data:", res.data);
    
    // Decrypt response if it exists
    if(res.data.ResponseData || typeof res.data === 'string') {
        const encryptedRes = res.data.ResponseData || res.data;
        console.log("Encrypted response:", encryptedRes);
    }
  } catch (e) {
    if (e.response) {
      console.log(`Failed HTTP:`, e.response.status, e.response.data);
    } else {
      console.log(`Failed Node:`, e.message);
    }
  }
}

testCrypto();
