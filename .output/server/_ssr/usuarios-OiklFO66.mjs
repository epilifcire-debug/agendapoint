import { i as __toESM } from "../_runtime.mjs";
import { t as useServerFn } from "./useServerFn-C4MBUhiH.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { d as DialogContent, f as DialogDescription, h as DialogTitle, l as Dialog, m as DialogPortal, p as DialogOverlay, u as DialogClose, v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { C as KeyRound, d as ShieldOff, f as ShieldCheck, g as Plus, k as Copy, m as Search, o as Trash2, t as X, u as ShieldX, y as MessageCircle } from "../_libs/lucide-react.mjs";
import { t as duasEtapas } from "./client-DB0AgEHu.mjs";
import { t as Button } from "./button-Ba4T6Zfg.mjs";
import { C as IconButton, D as PageHeader, S as EmptyState } from "./router-AhJZP8eO.mjs";
import { t as amIAdmin } from "./admin.functions-CmSTuvPh.mjs";
import { a as resetAdminAccountPassword, i as listAdminAccounts, n as createAdminAccount, o as setAdminAccountActive, r as deleteAdminAccount } from "./adminAccounts.functions-v8GK6omu.mjs";
import { t as maskPhone } from "./text-BdTN0GvO.mjs";
// node_modules/.nitro/vite/services/ssr/assets/usuarios-OiklFO66.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var KIND_LABEL = {
	master: "Administrador Master",
	producer: "Administrador Produtor",
	point: "Administrador Augustus",
	admin: "Administrador (antigo)"
};
var KIND_BG = {
	master: "bg-ink",
	producer: "bg-violet",
	point: "bg-teal-ink",
	admin: "bg-ink-soft"
};
var label = (a) => a.name || a.username || a.email;
var field = "block h-11 w-full min-w-0 rounded-md border border-line bg-sheet px-3 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20";
var when = (iso) => iso ? new Intl.DateTimeFormat("pt-BR", {
	timeZone: "America/Sao_Paulo",
	day: "2-digit",
	month: "short",
	hour: "2-digit",
	minute: "2-digit"
}).format(new Date(iso)) : "Nunca entrou";
/** Tela de Usuários: só o Administrador Master vê e gerencia as contas. */
function UsersPage() {
	const qc = useQueryClient();
	const meFn = useServerFn(amIAdmin);
	const me = useQuery({
		queryKey: ["am-i-admin"],
		queryFn: () => meFn()
	});
	const isMaster = me.data?.isMaster === true;
	const listFn = useServerFn(listAdminAccounts);
	const accounts = useQuery({
		queryKey: ["admin-accounts"],
		queryFn: () => listFn(),
		enabled: isMaster
	});
	const activeFn = useServerFn(setAdminAccountActive);
	const passwordFn = useServerFn(resetAdminAccountPassword);
	const deleteFn = useServerFn(deleteAdminAccount);
	const [query, setQuery] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("all");
	const [creating, setCreating] = (0, import_react.useState)(false);
	const [resetting, setResetting] = (0, import_react.useState)(null);
	const [zapReset, setZapReset] = (0, import_react.useState)("");
	const [resultado, setResultado] = (0, import_react.useState)(null);
	const [deleting, setDeleting] = (0, import_react.useState)(null);
	const resumo2fa = useQuery({
		queryKey: ["duas-etapas"],
		queryFn: () => duasEtapas.resumo(),
		enabled: isMaster
	});
	const cadastrados = resumo2fa.data?.cadastrados ?? [];
	const zerar = useMutation({
		mutationFn: (a) => duasEtapas.zerar(a.id),
		onSuccess: (_d, a) => {
			toast.success(`Duas etapas de ${label(a)} zeradas. A pessoa cadastra o celular de novo no próximo login.`);
			resumo2fa.refetch();
		},
		onError: (e) => toast.error(e.message)
	});
	const refresh = () => {
		qc.invalidateQueries({ queryKey: ["admin-accounts"] });
		qc.invalidateQueries({ queryKey: ["admin-stats"] });
	};
	const toggle = useMutation({
		mutationFn: (item) => activeFn({ data: item }),
		onSuccess: (_d, v) => {
			toast.success(v.active ? "Acesso liberado." : "Acesso bloqueado.");
			refresh();
		},
		onError: (e) => toast.error(e.message)
	});
	const reset = useMutation({
		mutationFn: () => passwordFn({ data: {
			id: resetting.id,
			whatsapp: zapReset
		} }),
		onSuccess: (r) => {
			setResultado({
				nome: label(resetting),
				...r
			});
			setResetting(null);
			refresh();
		},
		onError: (e) => toast.error(e.message)
	});
	const remove = useMutation({
		mutationFn: (id) => deleteFn({ data: { id } }),
		onSuccess: () => {
			toast.success(`Conta de ${label(deleting)} excluída.`);
			setDeleting(null);
			refresh();
			qc.invalidateQueries({ queryKey: ["managed-artists"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const busy = toggle.isPending || reset.isPending || remove.isPending;
	const all = accounts.data ?? [];
	const list = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		return all.filter((a) => (kind === "all" || a.kind === kind) && (!q || [
			a.name,
			a.username,
			a.email
		].some((v) => v?.toLowerCase().includes(q))));
	}, [
		all,
		kind,
		query
	]);
	const count = (k) => all.filter((a) => a.kind === k).length;
	if (me.data && !isMaster) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Área do Administrador Master",
		children: "Só o Administrador Master vê os usuários."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Usuários",
			description: accounts.data ? `${all.length} conta${all.length === 1 ? "" : "s"}: ${count("producer")} produtor${count("producer") === 1 ? "" : "es"}, ${count("point")} Augustus` : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "inline-block h-[1lh] w-48 animate-pulse rounded bg-line align-middle",
				"aria-hidden": true
			}),
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => setCreating(true),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Novo usuário"]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "relative min-w-56 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sr-only",
						children: "Buscar usuário"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-soft" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "Buscar por nome, usuário ou e-mail",
						className: `${field} pl-9`
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: "Tipo de conta"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				value: kind,
				onChange: (e) => setKind(e.target.value),
				className: `${field} w-auto`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "all",
						children: "Todos os tipos"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "master",
						children: "Master"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "producer",
						children: "Produtor"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "point",
						children: "Augustus"
					})
				]
			})] })]
		}),
		accounts.isLoading || !me.data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "panel divide-y divide-line",
			"aria-busy": true,
			"aria-label": "Carregando usuários",
			children: [
				0,
				1,
				2
			].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-center gap-4 px-5 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-10 w-10 animate-pulse rounded-full bg-line" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "grid flex-1 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-4 w-40 animate-pulse rounded bg-line" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-3 w-56 animate-pulse rounded bg-line/70" })]
				})]
			}, i))
		}) : accounts.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Não foi possível carregar os usuários",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => accounts.refetch(),
				children: "Tentar novamente"
			}),
			children: "Verifique a conexão e tente de novo."
		}) : list.length === 0 ? all.length <= 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Só você por aqui",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => setCreating(true),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Novo usuário"]
			}),
			children: "Crie contas de Produtor para cuidar dos shows dos artistas, ou de Augustus para só acompanhar."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Nenhum usuário encontrado",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => {
					setQuery("");
					setKind("all");
				},
				children: "Limpar filtros"
			}),
			children: "Tente outro nome ou tipo de conta."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "panel divide-y divide-line",
			children: list.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 sm:px-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `grid h-10 w-10 shrink-0 place-items-center rounded-full font-medium text-white ${KIND_BG[a.kind]}`,
						"aria-hidden": true,
						children: label(a).charAt(0).toUpperCase()
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-medium",
										children: [label(a), a.isSelf && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-ink-soft",
											children: " (você)"
										})]
									}),
									!a.active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "pi-status pi-status--cancelled",
										children: "Bloqueado"
									}) : a.provisional ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "pi-status pi-status--draft",
										children: "Senha provisória"
									}) : null,
									resumo2fa.data && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `pi-status ${cadastrados.includes(a.id) ? "pi-status--published" : "pi-status--draft"}`,
										children: cadastrados.includes(a.id) ? "Duas etapas" : "Sem duas etapas"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "truncate text-sm text-ink-soft",
								children: [a.username && `@${a.username}`, a.email].filter(Boolean).join(" · ")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-sm text-ink-soft",
								children: [
									KIND_LABEL[a.kind],
									a.kind === "producer" && ` · ${a.artists} artista${a.artists === 1 ? "" : "s"}`,
									" · Último acesso: ",
									when(a.lastSignInAt)
								]
							})
						]
					}),
					!a.isSelf && cadastrados.includes(a.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
						label: `Zerar duas etapas de ${label(a)}`,
						disabled: zerar.isPending,
						onClick: () => {
							if (confirm(`Zerar as duas etapas de ${label(a)}? Use quando a pessoa perdeu o celular e os códigos de reserva. Ela sai de todos os aparelhos e cadastra o celular de novo no próximo login.`)) zerar.mutate(a);
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldX, { className: "h-[18px] w-[18px]" })
					}),
					!a.isSelf && a.kind !== "master" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex shrink-0 gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: `Redefinir senha de ${label(a)}`,
								disabled: busy,
								onClick: () => {
									setResetting(a);
									setZapReset(a.whatsapp ? maskPhone(a.whatsapp) : "");
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "h-[18px] w-[18px]" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: a.active ? `Bloquear ${label(a)}` : `Liberar ${label(a)}`,
								disabled: busy,
								onClick: () => toggle.mutate({
									id: a.id,
									active: !a.active
								}),
								children: a.active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldOff, { className: "h-[18px] w-[18px]" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-[18px] w-[18px]" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: `Excluir ${label(a)}`,
								disabled: busy,
								onClick: () => setDeleting(a),
								className: "hover:text-pink-ink",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-[18px] w-[18px]" })
							})
						]
					})
				]
			}, a.id))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewUserDrawer, {
			open: creating,
			onOpenChange: setCreating,
			onCreated: (r) => {
				setResultado(r);
				refresh();
			}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultadoDialog, {
			resultado,
			onClose: () => setResultado(null)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!resetting,
			onOpenChange: (o) => {
				if (!o && !reset.isPending) setResetting(null);
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-50 bg-[#0c0d12]/50" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[10px] border border-line bg-sheet p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
						className: "section-title",
						children: [
							"Redefinir a senha de ",
							resetting && label(resetting),
							"?"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
						className: "mt-2 text-sm text-ink-soft",
						children: "A senha atual deixa de valer em todos os aparelhos. Com WhatsApp, a pessoa recebe um código e cria a senha nova. Sem WhatsApp, você vê uma senha provisória de 6 números, que vale 48 horas."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-4 grid gap-4",
						onSubmit: (e) => {
							e.preventDefault();
							reset.mutate();
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: ["WhatsApp (opcional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field,
								inputMode: "tel",
								autoComplete: "off",
								placeholder: "(00)00000-0000",
								value: zapReset,
								onChange: (e) => setZapReset(maskPhone(e.target.value))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									disabled: reset.isPending,
									children: "Cancelar"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								disabled: reset.isPending,
								children: reset.isPending ? "Salvando…" : "Redefinir senha"
							})]
						})]
					})
				]
			})] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!deleting,
			onOpenChange: (o) => {
				if (!o && !remove.isPending) setDeleting(null);
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-50 bg-[#0c0d12]/50" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[10px] border border-line bg-sheet p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
						className: "section-title",
						children: [
							"Excluir a conta de ",
							deleting && label(deleting),
							"?"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
						className: "mt-2 text-sm text-ink-soft",
						children: [
							"A pessoa perde o acesso na hora.",
							" ",
							deleting?.kind === "producer" && deleting.artists > 0 ? `${deleting.artists} artista${deleting.artists === 1 ? " fica" : "s ficam"} sem produtor e continua${deleting.artists === 1 ? "" : "m"} com você. ` : "",
							"Não dá para desfazer. Para só impedir o acesso, use Bloquear."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								autoFocus: true,
								disabled: remove.isPending,
								children: "Cancelar"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "destructive",
							disabled: remove.isPending,
							onClick: () => deleting && remove.mutate(deleting.id),
							children: remove.isPending ? "Excluindo…" : "Excluir conta"
						})]
					})
				]
			})] })
		})
	] });
}
/** Mostra uma vez a senha provisória (sem WhatsApp ou se o envio falhou) ou avisa que o código foi pelo WhatsApp. */
function ResultadoDialog({ resultado, onClose }) {
	const r = resultado;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: !!r,
		onOpenChange: (o) => {
			if (!o) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-50 bg-[#0c0d12]/50" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[20px_4px_20px_20px] border border-line bg-sheet p-6",
			children: [r?.codigo_enviado ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
				className: "section-title flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-5 w-5 text-teal-ink" }), " Código enviado pelo WhatsApp"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
				className: "mt-2 text-sm text-ink-soft",
				children: [
					r.nome,
					" recebeu um código de 6 números. Na tela de entrar, é só tocar em \"Esqueci a senha\"",
					r.usuario ? ` com o usuário ${r.usuario}` : "",
					" e digitar o código. Ele vale 10 minutos."
				]
			})] }) : r ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
					className: "section-title",
					children: ["Senha provisória de ", r.nome]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
					className: "mt-2 text-sm text-ink-soft",
					children: [
						r.falha_whatsapp ? `O código não saiu pelo WhatsApp porque ${r.falha_whatsapp}. ` : "",
						"Passe esta senha para a pessoa",
						r.usuario ? ` (usuário ${r.usuario})` : "",
						". Ela aparece só agora, vale 48 horas e é trocada no primeiro acesso."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "tabular mt-4 rounded-[12px_3px_12px_12px] bg-paper py-3 text-center font-poster text-[32px] font-bold tracking-[.2em]",
					children: r.senha_provisoria
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					className: "mt-3 w-full",
					onClick: () => navigator.clipboard?.writeText(r.senha_provisoria ?? "").then(() => toast.success("Senha copiada.")),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {}), " Copiar a senha"]
				})
			] }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Pronto" })
				})
			})]
		})] })
	});
}
var emptyForm = {
	name: "",
	username: "",
	email: "",
	whatsapp: "",
	kind: "producer"
};
function NewUserDrawer({ open, onOpenChange, onCreated }) {
	const createFn = useServerFn(createAdminAccount);
	const [form, setForm] = (0, import_react.useState)(emptyForm);
	const set = (key) => (e) => setForm((f) => ({
		...f,
		[key]: e.target.value
	}));
	const create = useMutation({
		mutationFn: () => createFn({ data: form }),
		onSuccess: (r) => {
			onCreated({
				nome: form.name,
				usuario: form.username,
				...r
			});
			setForm(emptyForm);
			onOpenChange(false);
		},
		onError: (e) => toast.error(e.message.startsWith("[") ? "Confira os campos e tente de novo." : e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (o) => {
			if (!create.isPending) onOpenChange(o);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-50 bg-[#0c0d12]/40" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "drawer-in fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-sheet",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-line px-5 py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "section-title",
						children: "Novo usuário"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
							label: "Fechar",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "sr-only",
					children: "Crie uma conta de Administrador Produtor ou Augustus."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "grid flex-1 content-start gap-4 overflow-y-auto px-5 py-5",
					onSubmit: (e) => {
						e.preventDefault();
						create.mutate();
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: ["Tipo de conta", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: field,
								value: form.kind,
								onChange: set("kind"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "producer",
									children: "Administrador Produtor: shows e galeria dos artistas ligados a ele"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "point",
									children: "Administrador Augustus: só acompanha, sem editar"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: ["Nome", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field,
								required: true,
								minLength: 2,
								value: form.name,
								onChange: set("name"),
								autoComplete: "off"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: [
								"Usuário",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: field,
									required: true,
									minLength: 3,
									maxLength: 30,
									pattern: "[a-z0-9][a-z0-9._\\-]{1,28}[a-z0-9]",
									value: form.username,
									onChange: (e) => setForm((f) => ({
										...f,
										username: e.target.value.toLowerCase().replace(/\s+/g, "")
									})),
									placeholder: "dudaproducao",
									autoCapitalize: "none",
									autoCorrect: "off",
									spellCheck: false,
									autoComplete: "off"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-normal text-ink-soft",
									children: "É o que a pessoa digita para entrar. Letras minúsculas, números, ponto, hífen ou sublinhado."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: ["E-mail (opcional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field,
								type: "email",
								value: form.email,
								onChange: set("email"),
								placeholder: "nome@exemplo.com",
								autoComplete: "off"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: [
								"WhatsApp (opcional)",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: field,
									inputMode: "tel",
									value: form.whatsapp,
									onChange: (e) => setForm((f) => ({
										...f,
										whatsapp: maskPhone(e.target.value)
									})),
									placeholder: "(00)00000-0000",
									autoComplete: "off"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-normal text-ink-soft",
									children: "Com WhatsApp, a pessoa recebe um código e cria a própria senha. Sem WhatsApp, você vê uma senha provisória de 6 números para passar a ela."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							size: "lg",
							disabled: create.isPending,
							className: "mt-2",
							children: create.isPending ? "Criando…" : "Criar usuário"
						})
					]
				})
			]
		})] })
	});
}
export { UsersPage as component };
