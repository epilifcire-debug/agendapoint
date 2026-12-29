import { i as __toESM } from "../_runtime.mjs";
import { g as Outlet, p as useLocation, w as useRouter, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as useServerFn } from "./useServerFn-C4MBUhiH.mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { N as CalendarDays, S as LayoutDashboard, i as UserCog, l as SlidersHorizontal, n as Users, x as LogOut } from "../_libs/lucide-react.mjs";
import { i as supabase } from "./client-DB0AgEHu.mjs";
import { t as amIAdmin } from "./admin.functions-CmSTuvPh.mjs";
import { A as ThemeToggle, M as cn, b as BrandMark, f as Route$16, v as InstallAppButton, x as EfcsysSignature } from "./router-AhJZP8eO.mjs";
// node_modules/.nitro/vite/services/ssr/assets/route-CHshK91t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NAV = [
	{
		to: "/dashboard",
		label: "Painel",
		short: "Painel",
		icon: LayoutDashboard
	},
	{
		to: "/artistas",
		label: "Artistas",
		short: "Artistas",
		icon: Users,
		managerOnly: true
	},
	{
		to: "/agenda",
		label: "Agenda",
		short: "Agenda",
		icon: CalendarDays,
		managerOnly: true
	},
	{
		to: "/usuarios",
		label: "Usuários",
		short: "Usuários",
		icon: UserCog,
		masterOnly: true
	},
	{
		to: "/settings",
		label: "Configurações",
		short: "Ajustes",
		icon: SlidersHorizontal
	}
];
function AuthenticatedLayout() {
	const router = useRouter();
	const queryClient = useQueryClient();
	const location = useLocation();
	const { user } = Route$16.useRouteContext();
	const adminFn = useServerFn(amIAdmin);
	const admin = useQuery({
		queryKey: ["am-i-admin"],
		queryFn: () => adminFn()
	});
	const d = admin.data;
	const isManager = !!d && (d.isAdmin || d.isProducer || d.isPoint);
	const items = NAV.filter((item) => item.masterOnly ? d?.isMaster === true : item.managerOnly ? isManager || admin.isLoading : true);
	const role = !d ? "" : d.isMaster ? "Administrador Master" : d.isProducer ? "Administrador Produtor" : d.isPoint ? "Administrador Augustus" : d.isAdmin ? "Administrador" : "Sem acesso";
	const name = user.user_metadata?.full_name || user.email || "Conta";
	(0, import_react.useEffect)(() => {
		window.__augSplashFim?.();
	}, []);
	async function handleSignOut() {
		await queryClient.cancelQueries();
		queryClient.clear();
		await supabase.auth.signOut();
		router.navigate({
			to: "/login",
			replace: true
		});
	}
	const isActive = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-paper lg:grid lg:grid-cols-[248px_minmax(0,1fr)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "sticky top-0 hidden h-dvh flex-col border-r border-line bg-sheet px-3 py-5 lg:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMark, {
						to: "/dashboard",
						className: "px-2 pb-5"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						"aria-label": "Navegação principal",
						className: "flex flex-col gap-1",
						children: items.map((item) => {
							const active = isActive(item.to);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: item.to,
								"aria-current": active ? "page" : void 0,
								className: cn("flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors", active ? "bg-violet/10 text-violet" : "text-ink-soft hover:bg-paper hover:text-ink"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, {
									className: "h-5 w-5",
									strokeWidth: 1.75
								}), item.label]
							}, item.to);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-auto grid gap-3 border-t border-line px-2 pt-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstallAppButton, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-semibold text-paper",
									children: name.slice(0, 1).toUpperCase()
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm font-medium",
										children: name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-xs text-ink-soft",
										children: admin.isLoading ? "…" : role
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: handleSignOut,
									className: "inline-flex h-10 items-center gap-2 rounded-md px-2 text-sm text-ink-soft hover:bg-paper hover:text-ink",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
										className: "h-[18px] w-[18px]",
										strokeWidth: 1.75
									}), " Sair"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EfcsysSignature, { version: true })
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
					className: "pt-safe sticky top-0 z-30 border-b border-line bg-sheet lg:hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex h-15 items-center justify-between py-2.5 pr-2 pl-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMark, { to: "/dashboard" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: handleSignOut,
								"aria-label": "Sair",
								className: "grid h-10 w-10 place-items-center rounded-md text-ink-soft hover:bg-paper hover:text-ink",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
									className: "h-[18px] w-[18px]",
									strokeWidth: 1.75
								})
							})]
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "mx-auto w-full max-w-[1120px] px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-8 lg:pb-12",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				"aria-label": "Navegação principal",
				className: "pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-sheet lg:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mx-auto grid max-w-lg",
					style: { gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` },
					children: items.map((item) => {
						const active = isActive(item.to);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: item.to,
							"aria-current": active ? "page" : void 0,
							className: cn("flex h-15 flex-col items-center justify-center gap-1 py-2 text-xs font-medium", active ? "text-violet" : "text-ink-soft"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, {
								className: "h-5 w-5",
								strokeWidth: 1.75
							}), item.short]
						}) }, item.to);
					})
				})
			})
		]
	});
}
export { AuthenticatedLayout as component };
