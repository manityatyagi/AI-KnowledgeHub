import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/webhook-errors.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/webhook-combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

const logWebhookEvent = (level, message, metadata = {}) => {
  logger.log(level, message, metadata);
};

const logSecurityEvent = (level, message, metadata = {}) => {
  const securityLogger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    ),
    transports: [
      new winston.transports.File({ filename: 'logs/security.log' })
    ]
  });

  securityLogger.log(level, message, metadata);
};

export { logWebhookEvent, logSecurityEvent };