const crypto = require('crypto');
const code = (prefix) => `${prefix}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
module.exports = { code, reference: (type) => `HMS-${type}-${crypto.randomBytes(10).toString('hex')}` };
