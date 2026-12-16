export const sessionId = 'session-1';

export const answerTimeoutMs = 2000;

export const shortAnswerTimeoutMs = 50;

export const slowAnswerMs = 500;

export const unreachableAuthUrl = 'http://127.0.0.1:1';

export const jsonHeaders = { 'content-type': 'application/json' };

export const authAnswers = {
    unauthorized: { status: 401, body: '{}' },
    failed: { status: 500, body: '{}' },
    withoutClientId: { status: 200, body: '{}' },
};
