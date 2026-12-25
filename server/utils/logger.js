const winston = require('winston');

const transports = [new winston.transports.Console()];
if (!process.env.VERCEL) {
  transports.push(new winston.transports.File({ filename: 'logs/error.log', level: 'error' }));
}

const logger = winston.createLogger({
  level: 'info',

  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.simple()
  ),

  transports
});

module.exports = logger;