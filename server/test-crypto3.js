const CryptoJS = require('crypto-js');
const axios = require('axios');

async function testCrypto() {
  const passKey = "QC62FQKXT2DQTO43LMWH5A44UKVPQ7LK5Y6HVHRQ3XTIKLDTB6HA";
  
  const payloadStr = JSON.stringify({
    grant_type: "password",
    username: "ops_maker",
    password: "TestIserveu@2026"
  });

  const keys = [
    { name: "passKey Utf8", key: CryptoJS.enc.Utf8.parse(passKey) },
    { name: "passKey Base64 (invalid but maybe)", key: CryptoJS.enc.Base64.parse(passKey) },
    { name: "passKey hash", key: CryptoJS.MD5(passKey) }
  ];

  for (let k of keys) {
    console.log("Trying", k.name);
    try {
      const encrypted = CryptoJS.AES.encrypt(payloadStr, k.key, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
      }).toString();

      const res = await axios.post('https://services-encr.iserveu.online/dev/nsdlab-internal/user-authorization/user/login', { RequestData: encrypted }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic bnNkbGFiLWludGVybmFsLWNsaWVudDpuc2RsYWItaW50ZXJuYWwtcGFzc3dvcmQ=',
          'User-Agent': 'Web',
          'Geo-Location': Buffer.from('latitude:0,longitude:0').toString('base64'),
          'pass_key': passKey
        }
      });
      console.log(`Success with ${k.name}!`, res.data);
      return;
    } catch (e) {
      if (e.response && e.response.data) {
        console.log(`Failed ${k.name}:`, e.response.data);
      } else {
        console.log(`Failed ${k.name}:`, e.message);
      }
    }
  }
}

testCrypto();
