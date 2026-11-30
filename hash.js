
import bcrypt from 'bcrypt';

const password = process.argv[2];

if (!password) {
  console.log("Usage: node hash.js YourPassword");
  process.exit(1);
}

bcrypt.hash(password, 10).then((hash) => console.log(hash));