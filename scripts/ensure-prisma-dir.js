const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'app', 'generated', 'prisma');

// Create directory recursively if it doesn't exist
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
  console.log(`Created directory: ${dir}`);
} else {
  console.log(`Directory already exists: ${dir}`);
}
