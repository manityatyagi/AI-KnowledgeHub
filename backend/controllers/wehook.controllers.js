import crypto from 'crypto';
import Document from '../models/document.model..js';
import RateLimiterMemory from 'rate-limiter-flexible';
import { logSecurityEvent, logWebhookEvent } from '../libs/advancedlogger.js';

const rateLimiter = new RateLimiterMemory({
  keyGenerator: (req) => req.ip,
  points: 10,
  duration: 300, 
});

const validateHMACSignature = (req, secret) => {
  const signature = req.headers['x-signature'];
  const timestamp = req.headers['x-timestamp'];
  
  if (!signature || !timestamp) {
    return false;
  }
  const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
  if (parseInt(timestamp) < fiveMinutesAgo) {
    return false;
  }

  const payload = JSON.stringify(req.body);
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${payload}`)
    .digest('hex');

  const providedSignatureBuffer = Buffer.from(signature, 'utf8');
  const expectedSignatureBuffer = Buffer.from(expectedSignature, 'utf8');
  
  return crypto.timingSafeEqual(providedSignatureBuffer, expectedSignatureBuffer);
};


const validateWebhookPayload = (payload) => {
  const errors = [];

  if (!payload.documentId) {
    errors.push('documentId is required');
  }

  if (!payload.status) {
    errors.push('status is required');
  } else if (!['completed', 'failed', 'processing'].includes(payload.status)) {
    errors.push('status must be one of: completed, failed, processing');
  }
  if (payload.status === 'completed' && !payload.summary) {
    errors.push('summary is required for completed status');
  }
  if (payload.status === 'failed' && !payload.errorMessage) {
    errors.push('errorMessage is required for failed status');
  }

  return errors;
};

exports.handleProcessingWebhook = async (req, res) => {
  const startTime = Date.now();
  const requestId = crypto.randomUUID();
  const clientIp = req.ip || req.connection.remoteAddress;

  try {
    await rateLimiter.consume(clientIp);
  } catch (rateLimitError) {
    logSecurityEvent('warn', 'Rate limit exceeded', {
      requestId,
      clientIp,
      endpoint: '/webhooks/processing'
    });
    return res.status(429).json({
      success: false,
      message: 'Too many requests',
      retryAfter: Math.ceil(rateLimitError.msBeforeNext / 1000)
    });
  }

  const isSignatureValid = validateHMACSignature(
    req, 
    process.env.WEBHOOK_SECRET_KEY
  );
  if (!isSignatureValid) {
    logSecurityEvent('error', 'Invalid HMAC signature', {
      requestId,
      clientIp,
      headers: req.headers,
      payload: req.body
    });

    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid signature',
      requestId
    });
  }
  const validationErrors = validateWebhookPayload(req.body);
  if (validationErrors.length > 0) {
    logWebhookEvent('warn', 'Payload validation failed', {
      requestId,
      validationErrors,
      payload: req.body
    });

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: validationErrors,
      requestId
    });
  }

  const { documentId, status, summary, errorMessage, chunkCount, metadata } = req.body;

  const session = await Document.startSession();
  session.startTransaction();

  try {
    const document = await Document.findById(documentId)
      .session(session)
      .select('+processingLock'); 

    if (!document) {
      await session.abortTransaction();
      session.endSession();
      logWebhookEvent('error', 'Document not found', {
        requestId,
        documentId,
        clientIp
      });

      return res.status(404).json({
        success: false,
        message: 'Document not found',
        requestId
      });
    }

    if (document.processingLock && document.processingLock > new Date(Date.now() - 300000)) {
      await session.abortTransaction();
      session.endSession();

      logWebhookEvent('warn', 'Document is locked for processing', {
        requestId,
        documentId,
        lockUntil: document.processingLock
      });

      return res.status(409).json({
        success: false,
        message: 'Document is currently being processed',
        requestId
      });
      const updateData = {
      status,
      lastProcessedAt: new Date(),
      processingLock: null 
    };

    if (status === 'completed') {
      updateData.summary = summary;
      updateData.processedAt = new Date();
      updateData.chunkCount = chunkCount;
      updateData.metadata = { ...document.metadata, ...metadata };
      updateData.errorMessage = null;
    } else if (status === 'failed') {
      updateData.errorMessage = errorMessage;
      updateData.retryCount = (document.retryCount || 0) + 1;
      updateData.nextRetryAt = new Date(Date.now() + (updateData.retryCount * 60000)); 
    }

    await Document.findByIdAndUpdate(documentId, updateData, { session });
    await session.commitTransaction();
    session.endSession();

    const processingTime = Date.now() - startTime;
    logWebhookEvent('info', `Document processing ${status}`, {
      requestId,
      documentId,
      status,
      chunkCount,
      processingTime,
      clientIp
    });

    if (req.app.get('socketio')) {
      req.app.get('socketio').to(`document-${documentId}`).emit('document-processing-update', {
        documentId,
        status,
        summary: status === 'completed' ? summary : undefined,
        updatedAt: new Date()
      });
    }

    res.status(200).json({
      success: true,
      message: `Document processing ${status}`,
      data: {
        documentId,
        status,
        processedAt: updateData.processedAt
      },
      requestId
    });
   }
  } catch (dbError) {
    await session.abortTransaction();
    session.endSession();

    logWebhookEvent('error', 'Database transaction failed', {
      requestId,
      documentId,
      error: dbError.message,
      stack: dbError.stack
    });

    throw dbError; 
}
}