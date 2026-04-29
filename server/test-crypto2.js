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
  const keyBuffer = CryptoJS.enc.Base64.parse(sKeyBase64);
  
  // Test variations
  const ivs = [
    { name: "IV = Key", iv: keyBuffer },
    { name: "IV = passKey (first 16 utf8)", iv: CryptoJS.enc.Utf8.parse(passKey.substring(0, 16)) },
    { name: "IV = passKey base64 parsed (truncate)", iv: CryptoJS.enc.Base64.parse(passKey) },
    { name: "IV = all zeros", iv: CryptoJS.lib.WordArray.create(new Uint32Array(4)) }
  ];

  for (let ivObj of ivs) {
    try {
      const encrypted = CryptoJS.AES.encrypt(payloadStr, keyBuffer, {
        iv: ivObj.iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      }).toString();

      const finalPayload = { RequestData: encrypted };
      
      const res = await axios.post('https://services-encr.iserveu.online/dev/nsdlab-internal/user-authorization/user/login', finalPayload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic bnNkbGFiLWludGVybmFsLWNsaWVudDpuc2RsYWItaW50ZXJuYWwtcGFzc3dvcmQ=',
          'User-Agent': 'Web',
          'Geo-Location': Buffer.from('latitude:0,longitude:0').toString('base64'),
          'pass_key': passKey
        }
      });
      console.log(`Success with ${ivObj.name}! Status:`, res.status);
      console.log(res.data);
      return; // Stop if success
    } catch (err) {
      if (err.response) {
        console.log(`Failed with ${ivObj.name}. Status:`, err.response.status, err.response.data.error?.message);
      } else {
        console.log(`Failed with ${ivObj.name}. Error:`, err.message);
      }
    }
  }
}

testCrypto();
