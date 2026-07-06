const SECRET_KEY = "user_auth_secure_token_salt_key_99#";

/**
 * Encrypts an object by converting it to a JSON string,
 * applying an XOR cipher with the secret key, and encoding it to Base64.
 */
export function encryptSession(data: any): string {
  try {
    const jsonString = JSON.stringify(data);
    let encrypted = '';
    for (let i = 0; i < jsonString.length; i++) {
      const charCode = jsonString.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length);
      encrypted += String.fromCharCode(charCode);
    }
    // Encode to base64 safely supporting Unicode characters
    return btoa(unescape(encodeURIComponent(encrypted)));
  } catch (error) {
    console.error('Session encryption failed:', error);
    return '';
  }
}

/**
 * Decrypts a Base64-encoded XOR cipher string back to its original object format.
 */
export function decryptSession(encryptedString: string): any {
  if (!encryptedString) return null;
  try {
    // Decode base64
    const decoded = decodeURIComponent(escape(atob(encryptedString)));
    let decrypted = '';
    for (let i = 0; i < decoded.length; i++) {
      const charCode = decoded.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length);
      decrypted += String.fromCharCode(charCode);
    }
    return JSON.parse(decrypted);
  } catch (error) {
    console.error('Session decryption failed:', error);
    return null;
  }
}
