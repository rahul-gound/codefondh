# Accessibility

Every CodeFondh component is built with keyboard operation, semantic HTML/ARIA, focus visibility, and reduced-motion safeguards:

- **Focus states**: Interactive controls use crisp `focus-visible` outlines bound to `--cf-ring`.
- **Mandatory names**: `IconButton` requires `aria-label` at the TypeScript type level.
- **Form associations**: `Input` and `Textarea` wire `<label htmlFor>`, `aria-describedby`, `aria-invalid`, and `role="alert"` error elements.
- **Overlay primitives**: `Dialog`, `Popover`, `Tooltip`, and `DropdownMenu` use Radix UI for focus trapping, focus restoration, Escape dismissal, and outside-click behavior.
- **Reduced motion**: `useReducedMotion()` disables magnetic offsets, ripples, hover lifts, tilt/glare transforms, and continuous shimmer animations automatically when `prefers-reduced-motion: reduce` is set.
- **Touch safety**: `TiltCard` ignores touch pointers so vertical page scrolling is never disrupted.
- **Live regions**: `Toast` uses `role="status"` and `aria-live="polite"`; `Progress` omits `aria-valuenow` in indeterminate mode.
