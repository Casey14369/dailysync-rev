import { setSecret } from '@actions/core';
import type { GarminConnect } from '@gooin/garmin-connect';

type GarminRegion = 'CN' | 'GLOBAL';
type GarminSession = ReturnType<GarminConnect['exportToken']>;

const isNonemptyString = (value: unknown): value is string =>
    typeof value === 'string' && value.length > 0;

export const getSessionFromEnv = (region: GarminRegion): GarminSession | undefined => {
    const secret = process.env.GARMIN_SESSIONS?.trim();
    if (!secret) {
        return undefined;
    }

    let session: GarminSession | undefined;
    try {
        session = JSON.parse(secret)?.[region];
    } catch {
        throw new Error('Invalid JSON in the GARMIN_SESSIONS secret.');
    }

    const oauth1 = session?.oauth1;
    const oauth2 = session?.oauth2;
    const fields = [oauth1?.oauth_token, oauth1?.oauth_token_secret, oauth2?.access_token];
    if (!oauth1 || !oauth2 || !fields.every(isNonemptyString)) {
        throw new Error(`The GARMIN_SESSIONS secret is missing required ${region} token fields.`);
    }
    if (process.env.GITHUB_ACTIONS === 'true') {
        [...fields, oauth2.refresh_token].filter(isNonemptyString).forEach(setSecret);
    }
    return { oauth1, oauth2 };
};
