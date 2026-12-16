export const patternsPath = '/api/v1/patterns';

export const noSuchPattern = { error: 'no such pattern' };

export const uploadOptions = { type: () => true, limit: '16mb' };

export const healthPaths = {
    health: '/health',
    ready: '/ready',
};

export const healthAnswers = {
    healthy: { status: 'ok' },
    ready: { status: 'ready' },
    notReady: { status: 'not ready' },
};
