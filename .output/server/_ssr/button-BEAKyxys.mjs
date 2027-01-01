import { i as __toESM } from "../_runtime.mjs";
import { g as Slot, v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { M as cn } from "./router-TNJ1Fi2w.mjs";
// node_modules/.nitro/vite/services/ssr/assets/button-BEAKyxys.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[18px] [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground hover:bg-violet",
			destructive: "bg-pink-ink text-white hover:opacity-90",
			outline: "border border-line bg-sheet text-ink hover:border-ink-soft",
			secondary: "border border-line bg-sheet text-ink hover:border-ink-soft",
			ghost: "text-ink-soft hover:bg-paper hover:text-ink",
			link: "text-violet underline-offset-4 hover:underline"
		},
		size: {
			default: "h-11 px-4",
			sm: "h-9 px-3",
			lg: "h-12 px-6 text-base",
			icon: "h-10 w-10"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	});
});
Button.displayName = "Button";
export { buttonVariants as n, Button as t };
