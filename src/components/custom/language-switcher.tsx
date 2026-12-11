// @polsia:user-owned — the language switcher in the header: one tap opens every language, each
// in its own name, with the current one marked.
//
// A Radix dropdown (menu semantics, roving focus, typeahead, Escape, focus returned to the
// button), so it works the same with a keyboard, a screen reader, a mouse and a thumb. Choosing
// a language remembers it on this device (src/lib/i18n/locales.ts LOCALE_STORAGE_KEY) and
// opens the same page in that language when it has a translation, else the translated home
// page. The button keeps one width in every language, so the header never shifts.

'use client';

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { Check, Languages } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { chromeFor } from '@/lib/i18n/chrome';
import {
  isTranslatedPath,
  LOCALE_STORAGE_KEY,
  LOCALES,
  localeFromPathname,
  stripLocale,
  switchTarget,
} from '@/lib/i18n/locales';
import { cn } from '@/lib/utils';

/** Remember the visitor's choice; a blocked storage changes nothing but persistence. */
function rememberLanguage(code: string) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, code);
  } catch {
    /* private mode or storage disabled: the URL still carries the language */
  }
}

export function LanguageSwitcher({ className }: { className?: string }) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const current = localeFromPathname(pathname);
  const messages = chromeFor(current.code);
  const translated = isTranslatedPath(stripLocale(pathname));
  const [open, setOpen] = React.useState(false);

  // Warm the other languages' home pages once the menu opens, so a choice lands at once.
  React.useEffect(() => {
    if (!open) return;
    for (const locale of LOCALES) {
      if (locale.code !== current.code) router.prefetch(switchTarget(pathname, locale.code));
    }
  }, [open, current.code, pathname, router]);

  const choose = (code: string) => {
    rememberLanguage(code);
    if (code === current.code) return;
    const target = switchTarget(pathname, code);
    router.push(target, { scroll: false });
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen} dir={current.dir} modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn('lang-trigger h-11 gap-1.5 rounded-full px-2.5 lg:h-9', className)}
          aria-label={`${messages.language}: ${current.native}`}
        >
          <Languages aria-hidden="true" className="opacity-80" />
          <span aria-hidden="true" className="lang-trigger-code">
            {current.short}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        collisionPadding={12}
        className="lang-menu w-[min(19rem,calc(100vw-1.5rem))] rounded-xl p-1.5 shadow-xl"
      >
        <DropdownMenuPrimitive.Label className="flex items-center gap-2 px-2.5 pt-1.5 pb-2 text-sm font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          <Languages aria-hidden="true" className="size-3.5" />
          {messages.language}
        </DropdownMenuPrimitive.Label>
        <DropdownMenuPrimitive.RadioGroup value={current.code} onValueChange={choose}>
          {LOCALES.map((locale) => (
            <DropdownMenuPrimitive.RadioItem
              key={locale.code}
              value={locale.code}
              textValue={locale.native}
              className="lang-option"
            >
              <span lang={locale.code} dir={locale.dir} className="lang-option-native">
                {locale.native}
              </span>
              {locale.english !== locale.native ? (
                <span lang="en" dir="ltr" className="lang-option-english">
                  {locale.english}
                </span>
              ) : null}
              <DropdownMenuPrimitive.ItemIndicator className="lang-option-check">
                <Check aria-hidden="true" className="size-4" />
              </DropdownMenuPrimitive.ItemIndicator>
            </DropdownMenuPrimitive.RadioItem>
          ))}
        </DropdownMenuPrimitive.RadioGroup>
        <p className="mx-1 mt-1.5 border-t border-border px-1.5 pt-2.5 pb-1 text-sm leading-relaxed text-pretty text-muted-foreground">
          {translated ? messages.scope : messages.englishOnly}
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Keeps `<html lang dir>` in step with the page after client-side navigation. The server sends
 * the right values with every full page load (src/lib/locale.ts); the root layout is not
 * re-rendered when the router moves between pages, so this follows the URL from then on.
 */
export function HtmlLocaleSync() {
  const pathname = usePathname() ?? '/';
  React.useEffect(() => {
    const locale = localeFromPathname(pathname);
    const root = document.documentElement;
    if (root.lang !== locale.code) root.lang = locale.code;
    if (root.dir !== locale.dir) root.dir = locale.dir;
  }, [pathname]);
  return null;
}
