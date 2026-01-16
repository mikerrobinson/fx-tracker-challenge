import fs from "fs";

const filePath = "original-message.txt";
const codedMessage = fs.readFileSync(filePath, "utf8");

let decodedMessage = "";

for (let i = 0; i < codedMessage.length; i++) {
  const char = codedMessage[i];

  if (/[a-zA-Z]/.test(char)) {
    const isUpperCase = char === char.toUpperCase();
    const baseCharCode = isUpperCase ? 65 : 97; // 'A' : 'a'
    const charPosition = char.charCodeAt(0) - baseCharCode;
    const newPosition = (charPosition - 13 + 26) % 26;
    const decodedChar = String.fromCharCode(baseCharCode + newPosition);
    decodedMessage += decodedChar;
  } else {
    decodedMessage += char;
  }
}

console.log(decodedMessage);
