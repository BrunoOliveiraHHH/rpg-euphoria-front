import { boot } from 'quasar/wrappers';
import CryptoJS from 'crypto-js';

const SECRET_KEY = import.meta.env.VITE_SECRET_KEY || 'AbC1dEf2gH3iJ4kL5mN6oP7qR8sT9uV0';

function generateIv() {
  const array = window.crypto.getRandomValues(new Uint8Array(16));
  return array;
}

function toWordArray(u8Array: Uint8Array): CryptoJS.lib.WordArray {
  const words = [];
  const len = u8Array.length;

  for (let i = 0; i < len; i += 4) {
    const b0 = u8Array[i] ?? 0;
    const b1 = u8Array[i + 1] ?? 0;
    const b2 = u8Array[i + 2] ?? 0;
    const b3 = u8Array[i + 3] ?? 0;

    words.push((b0 << 24) | (b1 << 16) | (b2 << 8) | b3);
  }

  return CryptoJS.lib.WordArray.create(words, len);
}

function encrypt(data: unknown) {
  const ivBytes = generateIv();
  const ivWordArray = toWordArray(ivBytes);

  const key = CryptoJS.enc.Utf8.parse(SECRET_KEY);

  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), key, {
    iv: ivWordArray,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  return {
    data: encrypted.ciphertext.toString(CryptoJS.enc.Base64),
    iv: CryptoJS.enc.Base64.stringify(ivWordArray),
  };
}

function decrypt(data: string, iv: string) {
  const key = CryptoJS.enc.Utf8.parse(SECRET_KEY);
  const ivWordArray = CryptoJS.enc.Base64.parse(iv);

  const cipherParams = CryptoJS.lib.CipherParams.create({
    ciphertext: CryptoJS.enc.Base64.parse(data),
  });

  const decrypted = CryptoJS.AES.decrypt(cipherParams, key, {
    iv: ivWordArray,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
}

export default boot(() => {});

export { encrypt, decrypt };
