// @polsia:user-owned — installing Renor. Renor installs from the app's own address, never from this
// website (manifest.ts asks browsers for an ordinary tab here). docs/release-sync.md, "Install".
import { RENOR_WEB_PREVIEW_URL } from '@/lib/business/renor-links';

/** This site's page that explains installing Renor. */
export const INSTALL_PATH = '/renor/install';

/**
 * The app's own install guide, "Get Renor on this device": readable before sign-in, it detects the
 * device and browser and shows their steps (the app's src/features/install, in production since
 * Release 9; checked 15 December 2026).
 */
export const INSTALL_GUIDE_URL = `${RENOR_WEB_PREVIEW_URL}/guides/install`;
