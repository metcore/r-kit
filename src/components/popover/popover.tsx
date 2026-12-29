import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cn } from '../../lib/utils';

// Elemen pemicu dibagikan ke PopoverContent untuk mencari Sheet/Modal tempat
// panel harus di-portal.
const PopoverTriggerContext = React.createContext<{
  trigger: HTMLButtonElement | null;
  setTrigger: (el: HTMLButtonElement | null) => void;
}>({ trigger: null, setTrigger: () => undefined });

export type PopoverProps = React.ComponentProps<typeof PopoverPrimitive.Root>;

export function Popover({ children, ...props }: PopoverProps) {
  const [trigger, setTrigger] = React.useState<HTMLButtonElement | null>(null);
  const context = React.useMemo(() => ({ trigger, setTrigger }), [trigger]);

  return (
    <PopoverTriggerContext.Provider value={context}>
      <PopoverPrimitive.Root {...props}>{children}</PopoverPrimitive.Root>
    </PopoverTriggerContext.Provider>
  );
}

export type PopoverTriggerProps = React.ComponentProps<
  typeof PopoverPrimitive.Trigger
>;

export function PopoverTrigger({ children, ...props }: PopoverTriggerProps) {
  const { setTrigger } = React.useContext(PopoverTriggerContext);

  return (
    <PopoverPrimitive.Trigger asChild ref={setTrigger} {...props}>
      {children}
    </PopoverPrimitive.Trigger>
  );
}

export type PopoverContentProps = React.ComponentProps<
  typeof PopoverPrimitive.Content
> & {
  portalProps?: React.ComponentProps<typeof PopoverPrimitive.Portal>;
};

const isInsideSelectMenu = (target: EventTarget | null) =>
  target instanceof Element && target.closest('[data-select-menu]') !== null;

export function PopoverContent({
  children,
  className,
  sideOffset = 4,
  collisionPadding = 8,
  portalProps,
  onInteractOutside,
  onEscapeKeyDown,
  onCloseAutoFocus,
  ...props
}: PopoverContentProps) {
  const { trigger } = React.useContext(PopoverTriggerContext);

  // Modal dan Sheet mengunci Tab di dalam elemennya sendiri. Panel yang
  // di-portal ke body akan kehilangan fokus begitu Tab ditekan.
  const container =
    trigger?.closest<HTMLElement>(
      '[data-slot="sheet-content"], [role="dialog"]:not([data-slot="popover-content"])'
    ) ?? undefined;

  return (
    <PopoverPrimitive.Portal container={container} {...portalProps}>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        // Menu Select di dalam panel dirender di luar panel, jadi memilih
        // opsinya tidak boleh dianggap klik di luar.
        onInteractOutside={(event) => {
          if (isInsideSelectMenu(event.target)) event.preventDefault();
          onInteractOutside?.(event);
        }}
        onEscapeKeyDown={(event) => {
          if (isInsideSelectMenu(event.target)) event.preventDefault();
          onEscapeKeyDown?.(event);
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          if (event.defaultPrevented) return;
          // Radix tidak mengembalikan fokus setelah klik di luar. Kembalikan
          // hanya bila klik itu tidak memindahkan fokus ke elemen lain.
          if (document.activeElement === document.body) {
            trigger?.focus({ preventScroll: true });
          }
        }}
        // Di atas Modal (z-999) dan pratinjau lampiran (z-1000), tetapi di bawah
        // menu Select (z-index 9999) yang bisa dibuka dari dalam panel.
        className={cn(
          'shadow-dropdown z-9998 max-h-(--radix-popover-content-available-height) max-w-[calc(100vw-16px)] overflow-y-auto rounded-xl border border-gray-200 bg-white p-4 outline-none',
          className
        )}
        {...props}
      >
        {children}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
