import { i as __toESM } from "../_runtime.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as useServerFn } from "./useServerFn-C4MBUhiH.mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { a as Overlay2, c as Title2, i as Description2, n as Cancel, o as Portal2, r as Content2, s as Root2, t as Action, v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { D as ExternalLink, N as CalendarDays, P as ArrowLeft, g as Plus, k as Copy, m as Search, o as Trash2, p as Share2, v as Pencil, w as ImagePlus } from "../_libs/lucide-react.mjs";
import { C as PageHeader, D as accentFor, O as cn, b as Ingresso, v as EmptyState, w as Status, y as IconButton } from "./router-B6Z1u57w.mjs";
import { n as buttonVariants, t as Button } from "./button-DrkGeLr9.mjs";
import { i as supabase } from "./client-7in-cq8e.mjs";
import { t as amIAdmin } from "./admin.functions-DYSKGYat.mjs";
import { i as listAdminAccounts } from "./adminAccounts.functions-DCLHY3Oo.mjs";
import { n as titleCase, r as upperUf } from "./text-BdTN0GvO.mjs";
import { a as deleteManagedEvent, c as listManagedEvents, d as saveManagedEvent, f as setArtistProducer, i as deleteManagedArtist, l as listManagedMedia, m as updateManagedArtist, n as confirmManagedUpload, o as deleteManagedMedia, p as setManagedArtistStatus, r as createManagedArtist, s as listManagedArtists, t as addManagedMediaLink, u as prepareManagedUpload } from "./managedArtists.functions-Fe2V2NsE.mjs";
// node_modules/.nitro/vite/services/ssr/assets/artistas-LA-7GEvj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AlertDialog = Root2;
var AlertDialogPortal = Portal2;
var AlertDialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Overlay2, {
	className: cn("fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
AlertDialogOverlay.displayName = Overlay2.displayName;
var AlertDialogContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg", className),
	...props
})] }));
AlertDialogContent.displayName = Content2.displayName;
var AlertDialogHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
AlertDialogHeader.displayName = "AlertDialogHeader";
var AlertDialogFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
AlertDialogFooter.displayName = "AlertDialogFooter";
var AlertDialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Title2, {
	ref,
	className: cn("text-lg font-semibold", className),
	...props
}));
AlertDialogTitle.displayName = Title2.displayName;
var AlertDialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Description2, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
AlertDialogDescription.displayName = Description2.displayName;
var AlertDialogAction = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
	ref,
	className: cn(buttonVariants(), className),
	...props
}));
AlertDialogAction.displayName = Action.displayName;
var AlertDialogCancel = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cancel, {
	ref,
	className: cn(buttonVariants({ variant: "outline" }), "mt-2 sm:mt-0", className),
	...props
}));
AlertDialogCancel.displayName = Cancel.displayName;
var input = "block w-full min-w-0 max-w-full min-h-11 rounded-md border border-line bg-sheet px-3 py-2.5 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20";
var AV_BG = {
	pink: "bg-pink",
	teal: "bg-teal",
	orange: "bg-orange",
	violet: "bg-violet"
};
var fields = [
	"artist_name",
	"slug",
	"bio",
	"genre",
	"city",
	"state",
	"phone",
	"whatsapp",
	"contact_email",
	"instagram",
	"spotify",
	"youtube",
	"tiktok",
	"sua_musica",
	"twitter",
	"soundcloud"
];
var labels = {
	artist_name: "Nome artístico",
	slug: "Slug público",
	bio: "Biografia",
	genre: "Gênero musical",
	city: "Cidade",
	state: "Estado (UF)",
	phone: "Telefone",
	whatsapp: "WhatsApp",
	contact_email: "E-mail para contratação",
	instagram: "Instagram",
	spotify: "Spotify",
	youtube: "YouTube",
	tiktok: "TikTok",
	sua_musica: "Sua Música",
	twitter: "Twitter / X",
	soundcloud: "SoundCloud"
};
var emptyArtist = () => ({
	...Object.fromEntries(fields.map((key) => [key, ""])),
	show_booking_contact: true
});
var artistForm = (artist) => ({
	...Object.fromEntries(fields.map((key) => [key, artist[key] ?? ""])),
	show_booking_contact: artist.show_booking_contact
});
var eventFields = [
	"title",
	"slug",
	"starts_at",
	"ends_at",
	"venue",
	"city",
	"state",
	"address",
	"maps_url",
	"ticket_url",
	"description"
];
var eventLabels = {
	title: "Nome do evento",
	slug: "Slug público",
	starts_at: "Data e horário",
	ends_at: "Término (opcional)",
	venue: "Local",
	city: "Cidade",
	state: "Estado (UF)",
	address: "Endereço",
	maps_url: "Link do Google Maps",
	ticket_url: "Link de ingressos",
	description: "Descrição"
};
var emptyEvent = () => ({
	...Object.fromEntries(eventFields.map((key) => [key, ""])),
	status: "scheduled",
	is_published: false
});
var eventForm = (event) => ({
	...Object.fromEntries(eventFields.map((key) => [key, key === "starts_at" || key === "ends_at" ? event[key] ? localDateTime(event[key]) : "" : event[key] ?? ""])),
	status: event.status,
	is_published: event.is_published
});
var localDateTime = (value) => {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "America/Sao_Paulo",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		hour12: false
	}).formatToParts(new Date(value));
	const get = (t) => parts.find((p) => p.type === t)?.value ?? "";
	return `${get("year")}-${get("month")}-${get("day")}T${get("hour") === "24" ? "00" : get("hour")}:${get("minute")}`;
};
var brToISO = (value) => (/* @__PURE__ */ new Date(`${value}:00-03:00`)).toISOString();
var slugify = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
var statuses = {
	draft: "Rascunho",
	published: "Publicado",
	hidden: "Oculto",
	archived: "Arquivado"
};
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "grid min-w-0 gap-2 text-sm font-medium",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), children]
	});
}
function ArtistsPage() {
	const qc = useQueryClient();
	const adminFn = useServerFn(amIAdmin);
	const listFn = useServerFn(listManagedArtists);
	const createFn = useServerFn(createManagedArtist);
	const updateFn = useServerFn(updateManagedArtist);
	const statusFn = useServerFn(setManagedArtistStatus);
	const eventsFn = useServerFn(listManagedEvents);
	const saveEventFn = useServerFn(saveManagedEvent);
	const removeEventFn = useServerFn(deleteManagedEvent);
	const removeArtistFn = useServerFn(deleteManagedArtist);
	const [toDelete, setToDelete] = (0, import_react.useState)(null);
	const [deleting, setDeleting] = (0, import_react.useState)(false);
	const mediaFn = useServerFn(listManagedMedia);
	const addMediaFn = useServerFn(addManagedMediaLink);
	const removeMediaFn = useServerFn(deleteManagedMedia);
	const prepareFn = useServerFn(prepareManagedUpload);
	const confirmFn = useServerFn(confirmManagedUpload);
	const admin = useQuery({
		queryKey: ["am-i-admin"],
		queryFn: () => adminFn()
	});
	const canEditProfile = admin.data?.isAdmin === true;
	const canEditAgenda = canEditProfile || admin.data?.isProducer === true;
	const isManager = canEditAgenda || admin.data?.isPoint === true;
	const artists = useQuery({
		queryKey: ["managed-artists"],
		queryFn: () => listFn(),
		enabled: !admin.data || isManager
	});
	const [search, setSearch] = (0, import_react.useState)("");
	const [selectedId, setSelectedId] = (0, import_react.useState)(null);
	const [creating, setCreating] = (0, import_react.useState)(false);
	const [tab, setTab] = (0, import_react.useState)("profile");
	const [form, setForm] = (0, import_react.useState)(emptyArtist);
	const [event, setEvent] = (0, import_react.useState)(emptyEvent);
	const [eventId, setEventId] = (0, import_react.useState)(null);
	const [mediaUrl, setMediaUrl] = (0, import_react.useState)("");
	const [mediaKind, setMediaKind] = (0, import_react.useState)("video");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [createStatus, setCreateStatus] = (0, import_react.useState)("published");
	const selected = artists.data?.artists.find((a) => a.id === selectedId);
	const events = useQuery({
		queryKey: ["managed-events", selectedId],
		queryFn: () => eventsFn({ data: { artistId: selectedId ?? "" } }),
		enabled: !!selectedId
	});
	const media = useQuery({
		queryKey: ["managed-media", selectedId],
		queryFn: () => mediaFn({ data: { artistId: selectedId ?? "" } }),
		enabled: !!selectedId
	});
	const refresh = () => Promise.all([
		qc.invalidateQueries({ queryKey: ["managed-artists"] }),
		qc.invalidateQueries({ queryKey: ["agenda-owners"] }),
		qc.invalidateQueries({ queryKey: ["admin-stats"] })
	]);
	const refreshEvents = async () => {
		await Promise.all([
			qc.invalidateQueries({ queryKey: ["managed-events", selectedId] }),
			qc.invalidateQueries({ queryKey: ["admin-agenda"] }),
			qc.invalidateQueries({ queryKey: ["admin-dash-agenda"] })
		]);
	};
	const refreshMedia = () => qc.invalidateQueries({ queryKey: ["managed-media", selectedId] });
	const run = async (action) => {
		setBusy(true);
		try {
			await action();
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Não foi possível concluir a ação.");
		} finally {
			setBusy(false);
		}
	};
	const link = (artist) => `${window.location.origin}/artistas/${artist.slug}`;
	const copy = async (url) => {
		await navigator.clipboard.writeText(url);
		toast.success("Link copiado.");
	};
	const share = async (artist) => {
		if (navigator.share) try {
			await navigator.share({
				title: `Agenda de ${artist.artist_name}`,
				url: link(artist)
			});
		} catch {}
		else await copy(link(artist));
	};
	const upload = async (file, purpose, eventId) => {
		if (!selectedId) return;
		const ext = file.name.split(".").at(-1)?.toLowerCase();
		if (!ext || ![
			"jpg",
			"jpeg",
			"png",
			"webp"
		].includes(ext) || !file.type.startsWith("image/") || file.size > 5242880) throw new Error("Escolha uma imagem JPG, PNG ou WebP de até 5 MB.");
		const signed = await prepareFn({ data: {
			artistId: selectedId,
			purpose,
			extension: ext
		} });
		const { error } = await supabase.storage.from("avatars").uploadToSignedUrl(signed.path, signed.token, file, { contentType: file.type });
		if (error) throw error;
		await confirmFn({ data: {
			artistId: selectedId,
			purpose,
			path: signed.path,
			...eventId ? { eventId } : {}
		} });
		purpose === "gallery" ? await refreshMedia() : purpose === "banner" ? await refreshEvents() : await refresh();
		const minWidth = purpose === "cover" || purpose === "banner" ? 1600 : purpose === "cover_mobile" ? 900 : 0;
		const dims = minWidth ? await imageSize(file) : null;
		if (dims && dims.w < minWidth) toast.warning(`Imagem salva, mas é pequena (${dims.w} × ${dims.h} px). Para ficar nítida, use uma foto com ${minWidth} px de largura ou mais, sem textos por cima.`, { duration: 9e3 });
		else toast.success("Imagem salva.");
	};
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const openArtist = (a, t = "profile") => {
		setSelectedId(a.id);
		setCreating(false);
		setTab(t === "profile" && admin.data && !admin.data.isAdmin ? "events" : t);
		setForm(artistForm(a));
		setEvent(emptyEvent());
		setEventId(null);
		window.scrollTo({ top: 0 });
	};
	const closeEditor = () => {
		setCreating(false);
		setSelectedId(null);
	};
	const confirmDelete = async () => {
		if (!toDelete) return;
		setDeleting(true);
		try {
			await removeArtistFn({ data: { id: toDelete.id } });
			if (selectedId === toDelete.id) closeEditor();
			await Promise.all([
				refresh(),
				qc.invalidateQueries({ queryKey: ["admin-agenda"] }),
				qc.invalidateQueries({ queryKey: ["admin-dash-agenda"] })
			]);
			toast.success(`${toDelete.artist_name} excluído.`);
			setToDelete(null);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Não foi possível excluir. Tente de novo.");
		} finally {
			setDeleting(false);
		}
	};
	const deleteDialog = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
		open: !!toDelete,
		onOpenChange: (open) => {
			if (!open && !deleting) setToDelete(null);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, { children: [
			"Excluir ",
			toDelete?.artist_name,
			"?"
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Os shows, a galeria e a página pública deste artista também serão apagados. Não dá para desfazer. Para só tirar do ar, mude a situação para Oculto." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
			disabled: deleting,
			autoFocus: true,
			children: "Cancelar"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
			disabled: deleting,
			onClick: (e) => {
				e.preventDefault();
				confirmDelete();
			},
			className: "bg-[var(--pink-ink)] text-white hover:bg-[var(--pink-ink)]/90",
			children: deleting ? "Excluindo…" : "Excluir artista"
		})] })] })
	});
	const saveArtist = () => run(async () => {
		const data = {
			...form,
			...Object.fromEntries(fields.filter((key) => !["artist_name", "slug"].includes(key)).map((key) => [key, form[key].trim() || null])),
			artist_name: form.artist_name.trim(),
			slug: form.slug.trim()
		};
		if (selectedId) await updateFn({ data: {
			id: selectedId,
			...data
		} });
		else {
			const created = await createFn({ data: {
				...data,
				status: createStatus
			} });
			setSelectedId(created.id);
			setCreating(false);
		}
		await refresh();
		toast.success("Artista salvo.");
	});
	if (admin.data && !isManager) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Área dos administradores",
		children: "Peça acesso ao Administrador Master para ver os artistas."
	});
	if (creating || selectedId) {
		const editingEvent = events.data?.events.find((item) => item.id === eventId);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			deleteDialog,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				back: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: closeEditor,
					className: "inline-flex items-center gap-1 hover:text-ink",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Artistas"]
				}),
				title: creating ? "Novo artista" : selected?.artist_name ?? "Artista",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [selected?.status === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/artistas/$slug",
						params: { slug: selected.slug },
						target: "_blank",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {}), " Ver página pública"]
					})
				}), tab === "profile" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					form: "artist-form",
					disabled: busy,
					children: busy ? "Salvando…" : creating ? "Criar artista" : "Salvar artista"
				})] })
			}),
			!creating && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "tablist",
				"aria-label": "Seções do artista",
				className: "mb-6 flex gap-1 border-b border-line",
				children: (canEditProfile ? [
					"profile",
					"events",
					"gallery"
				] : ["events", "gallery"]).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					"aria-selected": tab === t,
					onClick: () => setTab(t),
					className: `-mb-px h-11 border-b-2 px-3.5 text-sm font-medium ${tab === t ? "border-violet text-ink" : "border-transparent text-ink-soft hover:text-ink"}`,
					children: t === "profile" ? "Perfil" : t === "events" ? "Agenda" : "Galeria"
				}, t))
			}),
			tab === "profile" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					id: "artist-form",
					onSubmit: (e) => {
						e.preventDefault();
						saveArtist();
					},
					className: "panel grid gap-4 p-5 sm:grid-cols-2 sm:p-6",
					children: [
						fields.map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: key === "bio" ? "sm:col-span-2" : "",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
								label: labels[key],
								children: [key === "bio" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 4,
									className: input,
									value: form[key],
									onChange: (e) => setForm((f) => ({
										...f,
										[key]: e.target.value
									}))
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: input,
									value: form[key],
									required: key === "artist_name" || key === "slug",
									type: key === "contact_email" ? "email" : "text",
									inputMode: key === "phone" || key === "whatsapp" ? "tel" : void 0,
									maxLength: key === "state" ? 2 : void 0,
									onBlur: (e) => {
										const fmt = key === "artist_name" || key === "genre" || key === "city" ? titleCase : key === "state" ? upperUf : null;
										if (fmt) {
											const v = fmt(e.target.value);
											setForm((f) => f[key] === v ? f : {
												...f,
												[key]: v
											});
										}
									},
									onChange: (e) => setForm((f) => ({
										...f,
										[key]: key === "slug" ? e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") : e.target.value,
										...key === "artist_name" && !selectedId && (!f.slug || f.slug === slugify(f.artist_name)) ? { slug: slugify(e.target.value) } : {}
									}))
								}), key === "slug" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-normal text-ink-soft",
									children: [
										typeof window !== "undefined" ? window.location.host : "agenda.efcsys.com",
										"/artistas/",
										form.slug || "nome-do-artista"
									]
								})]
							})
						}, key)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-3 text-sm sm:col-span-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "h-5 w-5 accent-[var(--violet)]",
								checked: form.show_booking_contact,
								onChange: (e) => setForm((f) => ({
									...f,
									show_booking_contact: e.target.checked
								}))
							}), " Mostrar contato para contratação na página pública"]
						}),
						creating && !selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium sm:col-span-2",
							children: ["Situação", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: input,
								value: createStatus,
								onChange: (e) => setCreateStatus(e.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "published",
									children: "Publicado (página no ar)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "draft",
									children: "Rascunho (só a equipe vê)"
								})]
							})]
						}),
						selected && admin.data?.isMaster && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProducerField, {
							artist: selected,
							onSaved: refresh
						}),
						selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium sm:col-span-2",
							children: ["Situação", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: input,
								value: selected.status,
								disabled: busy,
								onChange: (e) => run(async () => {
									await statusFn({ data: {
										id: selected.id,
										status: e.target.value
									} });
									await refresh();
									toast.success("Situação atualizada.");
								}),
								children: Object.entries(statuses).map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value,
									children: label
								}, value))
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "grid content-start gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "section-title",
							children: "Como o público vê"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pi-stage overflow-hidden rounded-2xl bg-stage text-white",
							children: [selected?.cover_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: selected.cover_url,
								alt: "",
								className: "h-28 w-full object-cover"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-2 p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pi-strip !h-2 !w-20" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm text-white/80",
										children: [form.genre, [form.city, form.state].filter(Boolean).join(", ")].filter(Boolean).join(" · ") || "Gênero · Cidade"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "poster-title text-[56px] break-words",
										children: form.artist_name || "Nome do artista"
									})
								]
							})]
						}),
						selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UploadField, {
									label: "Foto do perfil",
									src: selected.avatar_url,
									disabled: busy,
									onFile: (file) => run(() => upload(file, "avatar"))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UploadField, {
									label: "Capa do computador",
									src: selected.cover_url,
									disabled: busy,
									onFile: (file) => run(() => upload(file, "cover"))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UploadField, {
									label: "Capa do celular",
									src: selected.cover_mobile_url,
									disabled: busy,
									onFile: (file) => run(() => upload(file, "cover_mobile"))
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-ink-soft",
							children: "Capa do computador: foto deitada, com 1920 × 800 px ou mais. Capa do celular: foto em pé, com 1080 × 1350 px ou mais. Sem textos por cima. Sem a capa do celular, o celular usa a do computador."
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-ink-soft",
							children: "Depois de criar o artista você poderá enviar foto e capa."
						}),
						selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex items-center justify-between gap-3 rounded-md border border-line bg-sheet px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-medium",
									children: "Excluir artista"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm text-ink-soft",
									children: "Apaga também os shows e a galeria."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "outline",
								className: "shrink-0 border-[var(--pink-ink)]/40 text-[var(--pink-ink)] hover:bg-[var(--pink-ink)]/5 hover:text-[var(--pink-ink)]",
								disabled: busy,
								onClick: () => setToDelete(selected),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), " Excluir"]
							})]
						})
					]
				})]
			}),
			tab === "events" && selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "grid content-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "section-title",
						children: ["Shows de ", selected.artist_name]
					}), events.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-28 animate-pulse rounded-2xl bg-sheet" }) : !events.data?.events.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						title: "Nenhum show cadastrado",
						children: "Os shows publicados aparecem na página pública do artista."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "aug-stagger grid gap-3",
						children: events.data.events.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ingresso, {
							start: item.starts_at,
							end: item.ends_at,
							title: item.title,
							place: [item.venue, [item.city, item.state].filter(Boolean).join(" – ")].filter(Boolean).join(", "),
							status: item.status === "cancelled" ? "cancelled" : item.is_published ? "published" : "draft",
							accent: accentFor(selected.id),
							actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								canEditAgenda && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
									label: "Editar show",
									onClick: () => {
										setEvent(eventForm(item));
										setEventId(item.id);
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-[18px] w-[18px]" })
								}),
								item.is_published && selected.status === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "grid h-10 w-10 place-items-center rounded-md text-ink-soft hover:bg-paper hover:text-ink",
									"aria-label": `Abrir página de ${item.title}`,
									title: "Abrir página do show",
									href: `/artistas/${selected.slug}/eventos/${item.slug}`,
									target: "_blank",
									rel: "noreferrer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-[18px] w-[18px]" })
								}),
								canEditAgenda && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
									label: "Excluir show",
									disabled: busy,
									onClick: () => {
										if (window.confirm(`Excluir o show "${item.title}"? Ele sai da agenda e da página pública.`)) run(async () => {
											await removeEventFn({ data: { id: item.id } });
											if (eventId === item.id) {
												setEventId(null);
												setEvent(emptyEvent());
											}
											await refreshEvents();
											toast.success("Show excluído.");
										});
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-[18px] w-[18px]" })
								})
							] })
						}) }, item.id))
					})]
				}), canEditAgenda && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (e) => {
						e.preventDefault();
						run(async () => {
							const result = await saveEventFn({ data: {
								artist_id: selected.id,
								...eventId ? { id: eventId } : {},
								...Object.fromEntries(eventFields.filter((key) => ![
									"title",
									"slug",
									"starts_at",
									"ends_at"
								].includes(key)).map((key) => [key, event[key].trim() || null])),
								title: event.title.trim(),
								slug: event.slug.trim(),
								starts_at: brToISO(event.starts_at),
								ends_at: event.ends_at ? brToISO(event.ends_at) : null,
								status: event.status,
								is_published: event.is_published
							} });
							setEventId(result.id);
							await refreshEvents();
							toast.success("Show salvo.");
						});
					},
					className: "panel grid content-start gap-4 p-5 sm:grid-cols-2 sm:p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "section-title sm:col-span-2",
							children: eventId ? `Editar ${editingEvent?.title ?? "show"}` : "Adicionar show"
						}),
						eventFields.map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: key === "description" || key === "title" ? "sm:col-span-2" : "",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: eventLabels[key],
								children: key === "description" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									className: input,
									rows: 3,
									value: event[key],
									onChange: (e) => setEvent((f) => ({
										...f,
										[key]: e.target.value
									}))
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: input,
									type: key === "starts_at" || key === "ends_at" ? "datetime-local" : key === "maps_url" || key === "ticket_url" ? "url" : "text",
									required: key === "title" || key === "slug" || key === "starts_at",
									value: event[key],
									onBlur: (e) => {
										const fmt = key === "city" ? titleCase : key === "state" ? upperUf : null;
										if (fmt) {
											const v = fmt(e.target.value);
											setEvent((f) => f[key] === v ? f : {
												...f,
												[key]: v
											});
										}
									},
									onChange: (e) => setEvent((f) => ({
										...f,
										[key]: e.target.value,
										...key === "title" && !eventId && (!f.slug || f.slug === slugify(f.title)) ? { slug: slugify(e.target.value) } : {}
									}))
								})
							})
						}, key)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Situação",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: input,
								value: event.status,
								onChange: (e) => setEvent((f) => ({
									...f,
									status: e.target.value
								})),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "scheduled",
										children: "Agendado"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "completed",
										children: "Realizado"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "cancelled",
										children: "Cancelado"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-3 self-end pb-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "h-5 w-5 accent-[var(--violet)]",
								checked: event.is_published,
								onChange: (e) => setEvent((f) => ({
									...f,
									is_published: e.target.checked
								}))
							}), " Publicar na página do artista"]
						}),
						eventId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "sm:col-span-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UploadField, {
								label: "Arte do show",
								src: editingEvent?.banner_url,
								disabled: busy,
								onFile: (file) => run(() => upload(file, "banner", eventId))
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 sm:col-span-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								disabled: busy,
								children: busy ? "Salvando…" : "Salvar show"
							}), eventId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								onClick: () => {
									setEvent(emptyEvent());
									setEventId(null);
								},
								children: "Adicionar outro show"
							})]
						})
					]
				})]
			}),
			tab === "gallery" && selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6",
				children: [canEditAgenda && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "panel grid gap-4 p-5 sm:p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "section-title",
						children: "Adicionar à galeria"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-end gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UploadField, {
							label: "Enviar foto",
							disabled: busy,
							onFile: (file) => run(() => upload(file, "gallery"))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "flex flex-1 flex-wrap items-end gap-3",
							onSubmit: (e) => {
								e.preventDefault();
								run(async () => {
									await addMediaFn({ data: {
										artist_id: selected.id,
										kind: mediaKind,
										external_url: mediaUrl
									} });
									setMediaUrl("");
									await refreshMedia();
									toast.success("Mídia adicionada.");
								});
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "min-w-[240px] flex-1",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Link de foto ou vídeo",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "url",
											required: true,
											className: input,
											value: mediaUrl,
											onChange: (e) => setMediaUrl(e.target.value),
											placeholder: "https://youtube.com/..."
										})
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Tipo",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										className: input,
										value: mediaKind,
										onChange: (e) => setMediaKind(e.target.value),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "video",
											children: "Vídeo"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "image",
											children: "Foto"
										})]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									disabled: busy,
									type: "submit",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Adicionar link"]
								})
							]
						})]
					})]
				}), !media.data?.media.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					title: "Galeria vazia",
					children: "Fotos e vídeos aparecem no fim da página pública do artista."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
					children: media.data.media.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "panel relative overflow-hidden",
						children: [item.kind === "image" && (item.display_url || item.external_url) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							className: "aspect-square w-full object-cover",
							src: String(item.display_url || item.external_url),
							alt: "Foto da galeria"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "flex aspect-square items-center justify-center gap-1 text-sm font-medium text-violet",
							href: String(item.external_url),
							target: "_blank",
							rel: "noreferrer",
							children: ["Abrir vídeo ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" })]
						}), canEditAgenda && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute top-1 right-1 rounded-md bg-sheet",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: "Remover da galeria",
								disabled: busy,
								onClick: () => {
									if (window.confirm("Remover esta mídia da galeria?")) run(async () => {
										await removeMediaFn({ data: { id: String(item.id) } });
										await refreshMedia();
										toast.success("Mídia removida.");
									});
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-[18px] w-[18px]" })
							})
						})]
					}, String(item.id)))
				})]
			})
		] });
	}
	const all = artists.data?.artists ?? [];
	const list = all.filter((a) => (statusFilter === "all" || a.status === statusFilter) && `${a.artist_name} ${a.slug} ${a.city ?? ""} ${a.genre ?? ""}`.toLowerCase().includes(search.toLowerCase()));
	const published = all.filter((a) => a.status === "published").length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		deleteDialog,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Artistas",
			description: artists.data ? `${all.length} artista${all.length === 1 ? "" : "s"}, ${published} publicado${published === 1 ? "" : "s"}` : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "inline-block h-[1lh] w-40 animate-pulse rounded bg-line align-middle",
				"aria-hidden": true
			}),
			actions: canEditProfile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => {
					setCreating(true);
					setSelectedId(null);
					setForm(emptyArtist());
					setTab("profile");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Novo artista"]
			}) : void 0
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-5 flex flex-wrap items-end gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "grid min-w-[220px] flex-1 gap-2 text-sm font-medium sm:max-w-sm",
				children: ["Buscar artista", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-soft" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: `${input} w-full pl-9`,
						placeholder: "Nome, cidade ou gênero",
						value: search,
						onChange: (e) => setSearch(e.target.value)
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "grid gap-2 text-sm font-medium",
				children: ["Situação", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: input,
					value: statusFilter,
					onChange: (e) => setStatusFilter(e.target.value),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "all",
						children: "Todas"
					}), Object.entries(statuses).map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value,
						children: label
					}, value))]
				})]
			})]
		}),
		artists.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListSkeleton, {}) : artists.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Não foi possível carregar os artistas",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => refresh(),
				children: "Tentar de novo"
			}),
			children: "Verifique a conexão e tente de novo."
		}) : !all.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Nenhum artista ainda",
			actions: canEditProfile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => {
					setCreating(true);
					setForm(emptyArtist());
					setTab("profile");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Novo artista"]
			}) : void 0,
			children: canEditProfile ? "Cada artista ganha uma página pública com a agenda de shows." : admin.data?.isProducer ? "Quando o Administrador Master ligar um artista a você, ele aparece aqui." : "Os artistas cadastrados aparecem aqui."
		}) : !list.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Nenhum artista encontrado",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => {
					setSearch("");
					setStatusFilter("all");
				},
				children: "Limpar filtros"
			}),
			children: "Nenhum artista corresponde à busca."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "panel divide-y divide-line",
			children: list.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-center gap-4 px-4 py-3.5 sm:px-5",
				children: [
					a.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						className: "h-11 w-11 shrink-0 rounded-full object-cover",
						alt: "",
						src: a.avatar_url
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `grid h-11 w-11 shrink-0 place-items-center rounded-full font-poster text-lg font-bold text-white ${AV_BG[accentFor(a.id)]}`,
						children: a.artist_name.slice(0, 1).toUpperCase()
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => openArtist(a),
						className: "min-w-0 flex-1 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block truncate font-medium",
							children: a.artist_name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block truncate text-sm text-ink-soft",
							children: [a.genre, [a.city, a.state].filter(Boolean).join(", ")].filter(Boolean).join(" · ") || `/${a.slug}`
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Status, {
						kind: a.status === "published" ? "published" : a.status === "draft" ? "draft" : "hidden",
						label: statuses[a.status]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "hidden items-center sm:flex",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: "Editar artista",
								onClick: () => openArtist(a),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-[18px] w-[18px]" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: "Agenda do artista",
								onClick: () => openArtist(a, "events"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-[18px] w-[18px]" })
							}),
							a.status === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: "Copiar link da agenda",
								onClick: () => run(() => copy(link(a))),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-[18px] w-[18px]" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: "Compartilhar agenda",
								onClick: () => run(() => share(a)),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-[18px] w-[18px]" })
							})] }),
							canEditProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: `Excluir ${a.artist_name}`,
								onClick: () => setToDelete(a),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-[18px] w-[18px]" })
							})
						]
					})
				]
			}, a.id))
		})
	] });
}
function UploadField({ label, src, disabled, onFile }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: `flex cursor-pointer items-center gap-3 rounded-md border border-line bg-sheet p-2 pr-3 text-sm font-medium hover:border-ink-soft ${disabled ? "pointer-events-none opacity-50" : ""}`,
		children: [
			src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src,
				alt: "",
				className: "h-10 w-10 shrink-0 rounded-md object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-10 w-10 shrink-0 place-items-center rounded-md bg-paper text-ink-soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "h-[18px] w-[18px]" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "file",
				accept: "image/jpeg,image/png,image/webp",
				disabled,
				className: "sr-only",
				onChange: (e) => {
					const file = e.target.files?.[0];
					if (file) onFile(file);
					e.target.value = "";
				}
			})
		]
	});
}
function ListSkeleton() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "panel divide-y divide-line",
		"aria-busy": true,
		"aria-label": "Carregando artistas",
		children: [
			0,
			1,
			2,
			3
		].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "flex items-center gap-4 px-4 py-3.5 sm:px-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-11 w-11 shrink-0 animate-pulse rounded-full bg-line" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "grid flex-1 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-4 w-40 animate-pulse rounded bg-line" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-3 w-28 animate-pulse rounded bg-line/70" })]
			})]
		}, i))
	});
}
/** Master escolhe o Administrador Produtor do artista (ou nenhum). */
function ProducerField({ artist, onSaved }) {
	const accountsFn = useServerFn(listAdminAccounts);
	const setFn = useServerFn(setArtistProducer);
	const accounts = useQuery({
		queryKey: ["admin-accounts"],
		queryFn: () => accountsFn()
	});
	const [saving, setSaving] = (0, import_react.useState)(false);
	const producers = (accounts.data ?? []).filter((a) => a.kind === "producer");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "grid min-w-0 gap-2 text-sm font-medium sm:col-span-2",
		children: [
			"Administrador Produtor",
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				className: input,
				value: artist.producer_id ?? "",
				disabled: saving || accounts.isLoading,
				onChange: async (e) => {
					setSaving(true);
					try {
						await setFn({ data: {
							artistId: artist.id,
							producerId: e.target.value || null
						} });
						await onSaved();
						toast.success(e.target.value ? "Produtor ligado ao artista." : "Artista sem produtor.");
					} catch (err) {
						toast.error(err instanceof Error ? err.message : "Não foi possível salvar. Tente de novo.");
					} finally {
						setSaving(false);
					}
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "",
					children: "Nenhum (só o Master cuida)"
				}), producers.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
					value: p.id,
					children: [[p.name, p.username && `@${p.username}`].filter(Boolean).join(" ") || p.email, p.active ? "" : " (bloqueado)"]
				}, p.id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-normal text-ink-soft",
				children: producers.length ? "O produtor cuida dos shows e da galeria deste artista." : "Crie um Administrador Produtor em Configurações para ligar aqui."
			})
		]
	});
}
async function imageSize(file) {
	try {
		const bmp = await createImageBitmap(file);
		const out = {
			w: bmp.width,
			h: bmp.height
		};
		bmp.close();
		return out;
	} catch {
		return null;
	}
}
export { ArtistsPage as component };
