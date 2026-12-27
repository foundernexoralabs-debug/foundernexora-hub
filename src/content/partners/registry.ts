// @polsia:user-owned — the Renor Partners registry: every partner with a page, in the order they
// joined. A partner page exists only for an entry here.
//
// To add a partner: copy an existing content file to src/content/partners/<slug>.ts, fill in only
// what the partner has sent and agreed to publish, then add it to the END of this list. The full
// steps and the approval rule are in docs/partners.md.
//
// Order matters: the first partner of each kind is introduced as "Renor's first … partner".
import type { PartnerProfile } from '@/lib/business/partners';
import { sohail } from './sohail';

export const PARTNER_REGISTRY: readonly PartnerProfile[] = [sohail];
