const b = require('bcryptjs');
const pw = process.argv[2];
if (!pw || pw.length < 12) { console.error('Usage: npm run hash -- "passphrase of 12+ chars"'); process.exit(1); }
console.log(b.hashSync(pw, 12).replace(/\$/g, '\\$'));
