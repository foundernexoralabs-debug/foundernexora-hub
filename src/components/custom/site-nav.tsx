// @polsia:user-owned — global navigation rendered from src/lib/nav.ts.

'use client';

import { ArrowUpRight, ChevronDown, Menu } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as React from 'react';
import { BrandMark } from '@/components/custom/brand-mark';
import { SocialLinks } from '@/components/custom/channel-links';
import { Disclosure } from '@/components/custom/disclosure';
import { LanguageSwitcher } from '@/components/custom/language-switcher';
import { ThemeToggle } from '@/components/custom/theme-toggle';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { companyName } from '@/lib/brand';
import { CONTACT_EMAIL, CONTACT_MAILTO } from '@/lib/business/ecosystem';
import { type ChromeMessages, chromeFor, navLabel } from '@/lib/i18n/chrome';
import { localeFromPathname, localizeHref, withAppLanguage } from '@/lib/i18n/locales';
import { type NavGroup, type NavItem, navItems } from '@/lib/nav';
import { siteName } from '@/lib/site';
import { cn } from '@/lib/utils';

// Session seam. The template ships with NO auth library, so `requiresAuth` items
// are hidden by default. We deliberately do NOT statically import an auth module
// here — a hard `@/lib/auth-client` import would break the build whenever auth is
// absent. When an auth module is installed it provides `@/lib/auth-client`; wire
// its session check in here so authenticated-only links appear, e.g.:
//
//   import { useSession } from '@/lib/auth-client';
//   function useIsAuthenticated() {
//     const { data } = useSession();
//     return Boolean(data?.session);
//   }
function useIsAuthenticated(): boolean {
  return false;
}

const isExternal = (href: string) => /^https?:\/\//.test(href);

function visibleItems(group: NavGroup, isAuthenticated: boolean, code = 'en'): NavItem[] {
  return navItems
    .filter((item) => item.group === group && (!item.requiresAuth || isAuthenticated))
    .sort(
      (a, b) =>
        (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER) ||
        a.label.localeCompare(b.label),
    )
    .map((item) => localizeItem(item, code));
}

/**
 * A nav item in the page's language: its label and menu heading translated (product names stay
 * as they are), and its link pointing at the translated page when there is one.
 */
function localizeItem(item: NavItem, code: string): NavItem {
  if (code === 'en') return item;
  const messages = chromeFor(code);
  return {
    ...item,
    label: navLabel(messages, item.label),
    menu: item.menu ? navLabel(messages, item.menu) : undefined,
    // Translated pages stay in the language; links into the app carry it (`?lang=`).
    href: withAppLanguage(localizeHref(item.href, code), code),
  };
}

/** The page's language and its header/footer strings, from the URL (`/de/…` is German). */
function usePageChrome(): { code: string; messages: ChromeMessages } {
  const code = localeFromPathname(usePathname()).code;
  return { code, messages: chromeFor(code) };
}

// Inline top-bar slots (a slot = one link OR one `menu` dropdown), capped so the
// bar can't grow wide. Kept here (not a sibling module) so a template upgrade
// re-stamps the whole nav as one user-owned file rather than seeding an orphan.
const MAX_PRIMARY_SLOTS = 5;

type NavSlot =
  | { readonly type: 'link'; readonly item: NavItem }
  | { readonly type: 'menu'; readonly label: string; readonly items: readonly NavItem[] };

const itemOrder = (i: NavItem) => i.order ?? Number.MAX_SAFE_INTEGER;
const slotOrder = (s: NavSlot) =>
  s.type === 'link' ? itemOrder(s.item) : Math.min(...s.items.map(itemOrder));
const slotLabel = (s: NavSlot) => (s.type === 'link' ? s.item.label : s.label);

// Items sharing a `menu` collapse into one dropdown (at their earliest position);
// the rest stay links. Sorts by `order` then label.
function buildPrimarySlots(items: readonly NavItem[]): NavSlot[] {
  const links: NavSlot[] = [];
  const menus = new Map<string, NavItem[]>();
  for (const item of items) {
    if (item.menu) {
      const bucket = menus.get(item.menu);
      if (bucket) bucket.push(item);
      else menus.set(item.menu, [item]);
    } else {
      links.push({ type: 'link', item });
    }
  }
  const menuSlots: NavSlot[] = [...menus].map(([label, its]) => ({
    type: 'menu',
    label,
    items: [...its].sort((a, b) => itemOrder(a) - itemOrder(b) || a.label.localeCompare(b.label)),
  }));
  return [...links, ...menuSlots].sort(
    (a, b) => slotOrder(a) - slotOrder(b) || slotLabel(a).localeCompare(slotLabel(b)),
  );
}

// At most MAX_PRIMARY_SLOTS triggers render; the rest collapse into "More".
function splitPrimarySlots(slots: NavSlot[]): { inline: NavSlot[]; overflow: NavSlot[] } {
  if (slots.length <= MAX_PRIMARY_SLOTS) return { inline: slots, overflow: [] };
  return {
    inline: slots.slice(0, MAX_PRIMARY_SLOTS - 1),
    overflow: slots.slice(MAX_PRIMARY_SLOTS - 1),
  };
}

/**
 * One nav item as a link: internal routes use next/link; external ones open in a new tab,
 * show a visible ↗ and say so to screen readers. Forwards props so Radix `asChild` works.
 */
const NavItemLink = React.forwardRef<
  HTMLAnchorElement,
  {
    item: NavItem;
    isActive: (href: string) => boolean;
  } & React.AnchorHTMLAttributes<HTMLAnchorElement>
>(function NavItemLink({ item, isActive, className, ...props }, ref) {
  const { messages } = usePageChrome();
  if (isExternal(item.href)) {
    return (
      <a
        ref={ref}
        {...props}
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn('gap-2', className)}
      >
        {item.label}
        <ArrowUpRight aria-hidden="true" className="size-3.5 opacity-70" />
        <span className="sr-only"> {messages.newTab}</span>
      </a>
    );
  }
  return (
    <Link
      ref={ref}
      {...props}
      href={item.href}
      className={className}
      aria-current={isActive(item.href) ? 'page' : undefined}
    >
      {item.label}
    </Link>
  );
});

/** True once the page has scrolled past `threshold` px; the header frosts over the content. */
function useScrolledPast(threshold: number): boolean {
  const [scrolled, setScrolled] = React.useState(false);
  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > threshold);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [threshold]);
  return scrolled;
}

/**
 * The first stop for keyboard users: jumps past the header to the page's content. Every
 * page's <main> carries id="main" and tabIndex={-1}, so following the link moves focus there.
 */
function SkipLink({ label }: { label: string }) {
  return (
    <a href="#main" className="skip-link">
      {label}
    </a>
  );
}

export function SiteNav() {
  const scrolled = useScrolledPast(24);
  const isAuthenticated = useIsAuthenticated();
  const { code, messages } = usePageChrome();
  const homeHref = localizeHref('/', code);
  // The brand links home, so drop a redundant home item from the rendered links.
  const primary = visibleItems('primary', isAuthenticated, code).filter(
    (item) => item.href !== homeHref,
  );
  const secondary = visibleItems('secondary', isAuthenticated, code);

  // Top-bar slots (links + `menu` dropdowns); `inline` renders, `overflow` → "More".
  const slots = buildPrimarySlots(primary);
  const { inline, overflow } = splitPrimarySlots(slots);
  const collapsedCount = primary.length + secondary.length;

  // Controlled so a drawer link both navigates AND dismisses the overlay; without
  // this the Sheet stays open over the new route after client-side navigation.
  const [open, setOpen] = React.useState(false);

  const pathname = usePathname();
  // Exact match for the root; segment-boundary match for everything else so
  // '/blog' highlights on '/blog/post' but '/' never matches every route.
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
  const isSlotActive = (slot: NavSlot) =>
    slot.type === 'link' ? isActive(slot.item.href) : slot.items.some((i) => isActive(i.href));

  return (
    <header
      className="site-header sticky top-0 z-40 w-full border-b border-border bg-background"
      data-scrolled={scrolled ? 'true' : undefined}
    >
      <SkipLink label={messages.skipToContent} />
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-screen-xl items-center gap-2 px-4 sm:px-6"
      >
        <Link
          href={homeHref}
          aria-label={messages.homeLabel}
          className="mr-2 inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg text-base font-semibold tracking-tight"
        >
          <BrandMark />
          <span>{siteName}</span>
        </Link>

        {/* Desktop (lg+): inline slots — direct links + `menu` dropdowns */}
        <div className="hidden items-center gap-1 lg:flex">
          {inline.map((slot) =>
            slot.type === 'link' ? (
              <Button
                key={slot.item.href}
                asChild
                variant="ghost"
                size="nav"
                className={cn(isActive(slot.item.href) && 'bg-accent text-accent-foreground')}
              >
                <Link
                  href={slot.item.href}
                  aria-current={isActive(slot.item.href) ? 'page' : undefined}
                >
                  {slot.item.label}
                </Link>
              </Button>
            ) : (
              <DropdownMenu key={`menu:${slot.label}`}>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="nav"
                    className={cn(isSlotActive(slot) && 'bg-accent text-accent-foreground')}
                  >
                    {slot.label}
                    <ChevronDown className="ml-1 size-4 opacity-60" aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {slot.items.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <NavItemLink item={item} isActive={isActive} />
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          )}

          {/* Overflow: everything past the cap collapses here so the bar can't grow wide */}
          {overflow.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="nav"
                  className={cn(overflow.some(isSlotActive) && 'bg-accent text-accent-foreground')}
                >
                  {messages.more}
                  <ChevronDown className="ml-1 size-4 opacity-60" aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {overflow.map((slot, index) => {
                  // Separate a menu group from its neighbours, but not plain links.
                  const fenced =
                    index > 0 && (slot.type === 'menu' || overflow[index - 1]?.type === 'menu');
                  return (
                    <React.Fragment
                      key={slot.type === 'link' ? slot.item.href : `menu:${slot.label}`}
                    >
                      {fenced && <DropdownMenuSeparator />}
                      {slot.type === 'link' ? (
                        <DropdownMenuItem asChild>
                          <Link
                            href={slot.item.href}
                            aria-current={isActive(slot.item.href) ? 'page' : undefined}
                          >
                            {slot.item.label}
                          </Link>
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuGroup>
                          <DropdownMenuLabel>{slot.label}</DropdownMenuLabel>
                          {slot.items.map((item) => (
                            <DropdownMenuItem key={item.href} asChild>
                              <NavItemLink item={item} isActive={isActive} />
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuGroup>
                      )}
                    </React.Fragment>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Right cluster: ml-auto pushes it right at every breakpoint */}
        <div className="ml-auto flex items-center gap-1">
          {/* Desktop secondary buttons */}
          <div className="hidden items-center gap-1 lg:flex">
            {secondary.map((item) => (
              <Button
                key={item.href}
                asChild
                variant="brand"
                size="nav"
                className="rounded-full px-4"
              >
                {isExternal(item.href) ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    {item.label}
                    <span className="sr-only"> {messages.newTab}</span>
                  </a>
                ) : (
                  <Link href={item.href} aria-current={isActive(item.href) ? 'page' : undefined}>
                    {item.label}
                  </Link>
                )}
              </Button>
            ))}
          </div>

          {/* Phones: the Ask Renor launcher docks here (OrbLauncher, LAUNCHER_DOCK), so it never
              floats over the page's text. The space is held from the first paint. */}
          <div data-orb-dock className="flex size-11 items-center justify-center sm:hidden" />

          {/* Always visible */}
          <ThemeToggle className="size-11 lg:size-9" />
          <LanguageSwitcher />

          {/* Phones and tablets (below lg): burger + drawer — only when there's something to collapse */}
          {collapsedCount > 0 && (
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="size-11 lg:hidden">
                  <Menu />
                  <span className="sr-only">{messages.openMenu}</span>
                </Button>
              </SheetTrigger>
              {/* The drawer fills the dynamic viewport (h-dvh, so a phone's browser bars never
                  hide its foot). The links scroll on their own; the app button is pinned below
                  them, above the home-indicator safe area, so it is always fully in view. */}
              <SheetContent
                side="right"
                aria-describedby={undefined}
                className="flex h-dvh flex-col gap-0 p-0"
              >
                <SheetHeader className="px-6 pt-6 pb-4">
                  <SheetTitle className="text-left">{siteName}</SheetTitle>
                </SheetHeader>
                <nav aria-label="Mobile" className="flex min-h-0 flex-1 flex-col">
                  <div
                    data-menu-links
                    className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-6 pt-2 pb-4"
                  >
                    {/* All slots, no overflow; a `menu` slot becomes a labeled section. */}
                    {slots.map((slot) =>
                      slot.type === 'link' ? (
                        <Button
                          key={slot.item.href}
                          asChild
                          variant="ghost"
                          className={cn(
                            'h-11 w-full justify-start text-base',
                            isActive(slot.item.href) && 'bg-accent text-accent-foreground',
                          )}
                        >
                          <Link
                            href={slot.item.href}
                            aria-current={isActive(slot.item.href) ? 'page' : undefined}
                            onClick={() => setOpen(false)}
                          >
                            {slot.item.label}
                          </Link>
                        </Button>
                      ) : (
                        <div key={`menu:${slot.label}`} className="flex flex-col gap-1">
                          <p className="px-3 pt-2 text-sm font-medium text-muted-foreground">
                            {slot.label}
                          </p>
                          {slot.items.map((item) => (
                            <Button
                              key={item.href}
                              asChild
                              variant="ghost"
                              className={cn(
                                'h-11 w-full justify-start pl-6 text-base',
                                isActive(item.href) && 'bg-accent text-accent-foreground',
                              )}
                            >
                              <NavItemLink
                                item={item}
                                isActive={isActive}
                                onClick={() => setOpen(false)}
                              />
                            </Button>
                          ))}
                        </div>
                      ),
                    )}
                  </div>
                  {secondary.length > 0 && (
                    <div
                      data-menu-foot
                      className="flex shrink-0 flex-col gap-2 border-t border-border bg-background px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
                    >
                      {secondary.map((item) => (
                        <Button
                          key={item.href}
                          asChild
                          variant="brand"
                          className="h-11 w-full rounded-full text-base"
                        >
                          {isExternal(item.href) ? (
                            <a
                              href={item.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setOpen(false)}
                            >
                              {item.label}
                              <ArrowUpRight aria-hidden="true" className="size-4" />
                              <span className="sr-only"> {messages.newTab}</span>
                            </a>
                          ) : (
                            <Link
                              href={item.href}
                              aria-current={isActive(item.href) ? 'page' : undefined}
                              onClick={() => setOpen(false)}
                            >
                              {item.label}
                            </Link>
                          )}
                        </Button>
                      ))}
                    </div>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </nav>
    </header>
  );
}

const FOOTER_LINK =
  'inline-flex min-h-11 items-center gap-1 rounded-sm text-[0.9375rem] text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline sm:min-h-9';

const FOOTER_HEADING = 'text-sm font-semibold tracking-[0.1em] text-foreground uppercase';

function FooterLinks({ items, className }: { items: readonly NavItem[]; className?: string }) {
  const { messages } = usePageChrome();
  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item.href}>
          {isExternal(item.href) ? (
            <a href={item.href} target="_blank" rel="noopener noreferrer" className={FOOTER_LINK}>
              {item.label}
              <ArrowUpRight aria-hidden="true" className="size-3.5 opacity-70" />
              <span className="sr-only"> {messages.newTab}</span>
            </a>
          ) : (
            <Link href={item.href} className={FOOTER_LINK}>
              {item.label}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SiteFooter() {
  const isAuthenticated = useIsAuthenticated();
  const { code, messages } = usePageChrome();
  const footer = visibleItems('footer', isAuthenticated, code);
  if (footer.length === 0) return null;
  // Columns in first-seen order; an item without a `menu` lands in "More".
  const columns = new Map<string, NavItem[]>();
  for (const item of footer) {
    const key = item.menu ?? 'More';
    columns.set(key, [...(columns.get(key) ?? []), item]);
  }
  const appLink = visibleItems('secondary', isAuthenticated, code).find((item) =>
    isExternal(item.href),
  );

  return (
    <footer className="border-t border-border bg-band">
      <div className="mx-auto grid max-w-screen-xl gap-7 px-5 py-9 sm:gap-12 sm:px-8 sm:py-16 lg:grid-cols-[1.35fr_2fr] lg:gap-16">
        <div className="max-w-sm">
          {/* The brand, then the company that makes it: "Renor · by FounderLab". */}
          <div className="flex flex-wrap items-center gap-x-2 text-base">
            <Link
              href={localizeHref('/', code)}
              aria-label={messages.homeLabel}
              className="inline-flex min-h-11 items-center gap-2.5 rounded-lg font-semibold tracking-tight"
            >
              <BrandMark />
              <span>{siteName}</span>
            </Link>
            <span aria-hidden="true" className="text-muted-foreground">
              ·
            </span>
            <span className="text-muted-foreground">
              {code === 'en' ? `by ${companyName}` : messages.byCompany}
            </span>
          </div>
          {code !== 'en' ? (
            <p className="mt-3 type-copy text-pretty text-muted-foreground max-sm:text-[0.9375rem] max-sm:leading-relaxed sm:mt-4">
              {messages.footerBlurb}
            </p>
          ) : (
            <p className="mt-3 type-copy text-muted-foreground max-sm:text-[0.9375rem] max-sm:leading-relaxed sm:mt-4">
              {companyName} builds <span className="font-medium text-foreground">Renor</span>, the
              AI workspace for chat, code, websites and projects
              <span className="hidden sm:inline">
                , alongside the{' '}
                <span className="font-medium text-foreground">Renor Plugin Store</span> and{' '}
                <span className="font-medium text-foreground">Zero to Proof</span>, our build in
                public
              </span>
              . Every product shows its real status.
            </p>
          )}
          {appLink ? (
            <Button
              asChild
              variant="secondary"
              className="mt-6 min-h-11 rounded-full px-5 max-sm:hidden"
            >
              <a href={appLink.href} target="_blank" rel="noopener noreferrer">
                {appLink.label}
                <ArrowUpRight aria-hidden="true" className="ml-1.5 size-4" />
                <span className="sr-only"> {messages.newTab}</span>
              </a>
            </Button>
          ) : null}
          <div className="mt-5 sm:mt-8">
            <p id="footer-follow" className={FOOTER_HEADING}>
              {messages.followAndShop}
            </p>
            <nav aria-labelledby="footer-follow">
              <SocialLinks className="mt-3" />
            </nav>
          </div>
        </div>
        <div className="hidden grid-cols-2 gap-x-6 gap-y-10 sm:grid sm:grid-cols-4">
          {[...columns].map(([heading, items]) => (
            <nav key={heading} aria-label={`${heading} links`}>
              <p className={FOOTER_HEADING}>{heading}</p>
              <FooterLinks items={items} className="mt-3 grid gap-0.5" />
            </nav>
          ))}
        </div>
        {/* Phones: each link group folds into one row, so the footer stays short and every
            link is still one tap away. */}
        <div className="divide-y divide-border border-y border-border sm:hidden">
          {[...columns].map(([heading, items]) => (
            <Disclosure
              key={heading}
              summary={<span className={FOOTER_HEADING}>{heading}</span>}
              summaryClassName="py-1"
            >
              <nav aria-label={`${heading} links`} className="pb-3">
                <FooterLinks items={items} className="grid grid-cols-2 gap-x-6" />
              </nav>
            </Disclosure>
          ))}
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-screen-xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 type-meta text-muted-foreground sm:px-8">
          <p className="py-2">
            © {new Date().getFullYear()} {companyName}. {messages.inPreview}
          </p>
          <a
            href={CONTACT_MAILTO}
            className="inline-flex min-h-11 items-center underline-offset-4 hover:text-foreground hover:underline sm:min-h-0"
          >
            <span className="sr-only">{messages.email} </span>
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </footer>
  );
}
