export type AuthAnswer = {
    status: number;
    body: string;
};

export type ReceivedRequest = {
    url?: string;
    cookie?: string;
};
