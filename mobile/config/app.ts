import identity from './identity.json';

/** The one place the app's name lives. Rename it in `identity.json`. */
export const APP_NAME = identity.appName;
export const APP_SCHEME = identity.scheme;

/** Screens run on local dummy data until the backend exists (Phase 7). */
export const USE_MOCK_API = process.env.EXPO_PUBLIC_USE_MOCK_API !== 'false';
