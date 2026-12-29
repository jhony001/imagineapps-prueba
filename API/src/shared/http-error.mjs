export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export function errorHandler(error, req, res, next) {
    if (res.headersSent) return next(error);
    if (error instanceof HttpError) {
        return res.status(error.status).json({ error: error.message });
    }
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Invalid JSON body' });
    }
    if (error.type === 'entity.too.large') {
        return res.status(413).json({ error: 'Request body too large' });
    }
    if (error.name === 'ValidationError' || error.name === 'CastError') {
        return res.status(400).json({ error: 'Invalid request data' });
    }
    if (error.code === 11000) {
        return res.status(409).json({ error: 'Resource already exists' });
    }
    // Do not expose connection details, queries, credentials or stack traces.
    console.error('Request failed:', error.name);
    return res.status(500).json({ error: 'Internal server error' });
}

export const asyncHandler = (handler) => (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
};
