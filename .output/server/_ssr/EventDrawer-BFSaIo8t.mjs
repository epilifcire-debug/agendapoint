import { i as __toESM } from "../_runtime.mjs";
import { n as titleCase } from "./text-BdTN0GvO.mjs";
import { t as useServerFn } from "./useServerFn-C4MBUhiH.mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { d as DialogContent, f as DialogDescription, h as DialogTitle, l as Dialog, m as DialogPortal, p as DialogOverlay, u as DialogClose, v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as X } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Button } from "./button-Ba4T6Zfg.mjs";
import { d as saveManagedEvent, s as listManagedArtists } from "./managedArtists.functions-BLZ8_KkG.mjs";
// node_modules/.nitro/vite/services/ssr/assets/EventDrawer-BFSaIo8t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var slugify = (value) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
var field = "block min-h-11 w-full min-w-0 max-w-full rounded-md border border-line bg-sheet px-3 py-2.5 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20";
var empty = (artistId = "") => ({
	artist_id: artistId,
	title: "",
	date: "",
	time: "21:00",
	end_time: "",
	venue: "",
	city: "",
	state: "",
	ticket_url: "",
	publish: false
});
/** Painel lateral para adicionar um show sem sair da tela atual. */
function EventDrawer({ open, onOpenChange, defaultArtistId }) {
	const qc = useQueryClient();
	const listFn = useServerFn(listManagedArtists);
	const saveFn = useServerFn(saveManagedEvent);
	const artists = useQuery({
		queryKey: ["managed-artists"],
		queryFn: () => listFn(),
		enabled: open
	});
	const [form, setForm] = (0, import_react.useState)(empty(defaultArtistId));
	const [touched, setTouched] = (0, import_react.useState)({});
	const [saving, setSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (open) {
			setForm(empty(defaultArtistId));
			setTouched({});
		}
	}, [open, defaultArtistId]);
	(0, import_react.useEffect)(() => {
		if (open && !form.artist_id && artists.data?.artists.length) setForm((f) => ({
			...f,
			artist_id: artists.data.artists[0].id
		}));
	}, [
		open,
		artists.data,
		form.artist_id
	]);
	const errors = {
		title: !form.title.trim() ? "Dê um nome ao show." : "",
		date: !form.date ? "Escolha a data do show." : "",
		ticket_url: form.ticket_url && !/^https?:\/\//.test(form.ticket_url) ? "Use um link completo, como https://pointdoingresso.com.br/..." : ""
	};
	const show = (k) => touched[k] ? errors[k] : "";
	const set = (k) => (e) => {
		const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
		setForm((f) => ({
			...f,
			[k]: value
		}));
	};
	async function submit(e) {
		e.preventDefault();
		setTouched({
			title: true,
			date: true,
			ticket_url: true
		});
		const first = Object.keys(errors).find((k) => errors[k]);
		if (first) {
			document.getElementById(`ev-${first}`)?.focus();
			return;
		}
		setSaving(true);
		try {
			const startsAt = (/* @__PURE__ */ new Date(`${form.date}T${form.time || "00:00"}:00-03:00`)).toISOString();
			let endsAt = null;
			if (form.end_time) {
				const end = /* @__PURE__ */ new Date(`${form.date}T${form.end_time}:00-03:00`);
				if (end.getTime() <= new Date(startsAt).getTime()) end.setUTCDate(end.getUTCDate() + 1);
				endsAt = end.toISOString();
			}
			await saveFn({ data: {
				artist_id: form.artist_id,
				title: form.title.trim(),
				slug: `${slugify(form.title)}-${form.date.replaceAll("-", "")}`.slice(0, 80),
				starts_at: startsAt,
				ends_at: endsAt,
				venue: form.venue.trim() || null,
				city: form.city.trim() || null,
				state: form.state.trim().toUpperCase() || null,
				address: null,
				maps_url: null,
				ticket_url: form.ticket_url.trim() || null,
				description: null,
				status: "scheduled",
				is_published: form.publish
			} });
			await Promise.all([
				qc.invalidateQueries({ queryKey: ["admin-agenda"] }),
				qc.invalidateQueries({ queryKey: ["admin-dash-agenda"] }),
				qc.invalidateQueries({ queryKey: ["managed-events"] })
			]);
			toast.success(form.publish ? "Show publicado." : "Show salvo como rascunho.");
			onOpenChange(false);
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Não foi possível salvar o show. Tente de novo.");
		} finally {
			setSaving(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-50 bg-[#0c0d12]/50" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] animate-drawer flex-col border-l border-line bg-sheet text-ink outline-none",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center justify-between border-b border-line py-3 pr-3 pl-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "section-title",
						children: "Adicionar show"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						className: "grid h-10 w-10 place-items-center rounded-md text-ink-soft hover:bg-paper hover:text-ink",
						"aria-label": "Fechar",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "sr-only",
					children: "Cadastre um show para um artista."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					id: "event-drawer",
					onSubmit: submit,
					noValidate: true,
					className: "grid flex-1 content-start gap-4 overflow-y-auto p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: ["Artista", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: field,
								value: form.artist_id,
								onChange: set("artist_id"),
								children: [artists.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Carregando…" }), artists.data?.artists.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: a.id,
									children: a.artist_name
								}, a.id))]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: [
								"Nome do show",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "ev-title",
									className: field,
									value: form.title,
									onChange: set("title"),
									onBlur: () => setTouched((t) => ({
										...t,
										title: true
									})),
									"aria-invalid": !!show("title"),
									placeholder: "Festival de Verão"
								}),
								show("title") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-normal text-pink-ink",
									children: show("title")
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid min-w-0 gap-2 text-sm font-medium",
							children: [
								"Data",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "ev-date",
									type: "date",
									className: field,
									value: form.date,
									onChange: set("date"),
									onBlur: () => setTouched((t) => ({
										...t,
										date: true
									})),
									"aria-invalid": !!show("date")
								}),
								show("date") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-normal text-pink-ink",
									children: show("date")
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "grid min-w-0 gap-2 text-sm font-medium",
								children: ["Início", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "time",
									className: field,
									value: form.time,
									onChange: set("time")
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "grid min-w-0 gap-2 text-sm font-medium",
								children: ["Término (opcional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "time",
									className: field,
									value: form.end_time,
									onChange: set("end_time")
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: ["Local", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field,
								value: form.venue,
								onChange: set("venue"),
								placeholder: "Arena Norte"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-[1fr_88px] gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "grid gap-2 text-sm font-medium",
								children: ["Cidade", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: field,
									value: form.city,
									onChange: set("city"),
									onBlur: (e) => {
										const v = titleCase(e.target.value);
										setForm((f) => f.city === v ? f : {
											...f,
											city: v
										});
									}
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "grid gap-2 text-sm font-medium",
								children: ["UF", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: field,
									value: form.state,
									onChange: set("state"),
									maxLength: 2,
									placeholder: "SE"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: [
								"Link do ingresso",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "ev-ticket_url",
									type: "url",
									inputMode: "url",
									className: field,
									value: form.ticket_url,
									onChange: set("ticket_url"),
									onBlur: () => setTouched((t) => ({
										...t,
										ticket_url: true
									})),
									placeholder: "https://pointdoingresso.com.br/..."
								}),
								show("ticket_url") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-normal text-pink-ink",
									children: show("ticket_url")
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "h-5 w-5 accent-[var(--violet)]",
								checked: form.publish,
								onChange: set("publish")
							}), "Publicar na página do artista"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
					className: "pb-safe flex justify-end gap-2 border-t border-line p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							children: "Cancelar"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						form: "event-drawer",
						disabled: saving,
						children: saving ? "Salvando…" : "Salvar show"
					})]
				})
			]
		})] })
	});
}
/** Converte o status de um evento da agenda no status visual. */
function eventStatusKind(e) {
	if (e.status === "cancelled") return "cancelled";
	if (e.isPublished === false) return "draft";
	return "published";
}
export { eventStatusKind as n, EventDrawer as t };
