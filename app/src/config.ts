import Constants from 'expo-constants';

type Extra = { feedUrl: string; siteUrl: string; repoUrl: string };
const extra = (Constants.expoConfig?.extra ?? {}) as Partial<Extra>;

export const FEED_URL = extra.feedUrl ?? '';
export const SITE_URL = extra.siteUrl ?? '';
export const REPO_URL = extra.repoUrl ?? '';
export const SUPPORT_URL = `${SITE_URL}/support.html`;
export const PRIVACY_URL = `${SITE_URL}/privacy.html`;
