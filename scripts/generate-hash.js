const bcrypt = require('bcryptjs');

async function hash() {
    const h = await bcrypt.hash('coastedcode2025', 10);
    console.log('HASH:', h);
}

hash();
