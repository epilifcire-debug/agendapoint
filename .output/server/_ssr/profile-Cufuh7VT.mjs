import { i as __toESM } from "../_runtime.mjs";
import { t as maskPhone } from "./text-BdTN0GvO.mjs";
import { t as useServerFn } from "./useServerFn-C4MBUhiH.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { D as ExternalLink, a as Upload, h as Save, k as Copy, r as User } from "../_libs/lucide-react.mjs";
import { n as setCoverUrl, r as updateMyProfile, t as getMyProfile } from "./profile.functions-Cg-VqF5t.mjs";
import { i as setAvatarUrl } from "./googleCalendar.functions-CjG2Tbfy.mjs";
import { i as supabase } from "./client-7in-cq8e.mjs";
import { t as shareTargets } from "./share-C2rfFbl2.mjs";
import { t as amIAdmin } from "./admin.functions-DiaWWYZi.mjs";
import { C as PageHeader } from "./router-rbLy9QLO.mjs";
import { n as CartaoDuasEtapas } from "./DuasEtapas-B5OxANZA.mjs";
// node_modules/.nitro/vite/services/ssr/assets/profile-Cufuh7VT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var empty = {
	artist_name: "",
	handle: "",
	bio: "",
	avatar_url: "",
	cover_url: "",
	cover_fit: "cover",
	cover_zoom: 100,
	whatsapp: "",
	phone: "",
	show_whatsapp: false,
	contact_email: "",
	instagram: "",
	youtube: "",
	spotify: "",
	tiktok: "",
	soundcloud: "",
	twitter: "",
	city: "",
	genre: ""
};
function ProfilePage() {
	const qc = useQueryClient();
	const getFn = useServerFn(getMyProfile);
	const updateFn = useServerFn(updateMyProfile);
	const setAvatarFn = useServerFn(setAvatarUrl);
	const setCoverFn = useServerFn(setCoverUrl);
	const profile = useQuery({
		queryKey: ["profile"],
		queryFn: () => getFn()
	});
	const adminFn = useServerFn(amIAdmin);
	const isAdmin = useQuery({
		queryKey: ["am-i-admin"],
		queryFn: () => adminFn()
	}).data?.isAdmin === true;
	const [form, setForm] = (0, import_react.useState)(empty);
	const [avatarPreview, setAvatarPreview] = (0, import_react.useState)("");
	const [coverPreview, setCoverPreview] = (0, import_react.useState)("");
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [uploadingCover, setUploadingCover] = (0, import_react.useState)(false);
	const fileRef = (0, import_react.useRef)(null);
	const coverRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (profile.data) {
			setAvatarPreview(profile.data.avatar_display_url ?? "");
			setCoverPreview(isAdmin ? "" : profile.data.cover_display_url ?? "");
			setForm({
				artist_name: profile.data.artist_name ?? "",
				handle: profile.data.handle ?? "",
				bio: profile.data.bio ?? "",
				avatar_url: profile.data.avatar_url ?? "",
				cover_url: profile.data.cover_url ?? "",
				cover_fit: profile.data.cover_fit === "contain" ? "contain" : "cover",
				cover_zoom: Number(profile.data.cover_zoom ?? 100),
				whatsapp: profile.data.whatsapp ?? "",
				phone: maskPhone(String(profile.data.phone ?? "")),
				show_whatsapp: Boolean(profile.data.show_whatsapp),
				contact_email: profile.data.contact_email ?? "",
				instagram: profile.data.instagram ?? "",
				youtube: profile.data.youtube ?? "",
				spotify: profile.data.spotify ?? "",
				tiktok: profile.data.tiktok ?? "",
				soundcloud: profile.data.soundcloud ?? "",
				twitter: profile.data.twitter ?? "",
				city: profile.data.city ?? "",
				genre: profile.data.genre ?? ""
			});
		}
	}, [profile.data, isAdmin]);
	async function uploadImage(file, kind) {
		const { data: userData } = await supabase.auth.getUser();
		const uid = userData.user?.id;
		if (!uid) throw new Error("Sessão expirada. Entre novamente.");
		const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
		const path = `${uid}/${kind}-${Date.now()}.${ext}`;
		const { error: upErr } = await supabase.storage.from("avatars").upload(path, file, {
			cacheControl: "3600",
			upsert: true,
			contentType: file.type
		});
		if (upErr) throw new Error("Não foi possível enviar a imagem. Tente novamente.");
		const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(path, 86400);
		return {
			path,
			preview: signed?.signedUrl ?? ""
		};
	}
	async function handleAvatarUpload(file) {
		if (!file.type.startsWith("image/")) {
			toast.error("Selecione uma imagem.");
			return;
		}
		if (file.size > 5242880) {
			toast.error("Máximo 5MB.");
			return;
		}
		setUploading(true);
		try {
			const { path, preview } = await uploadImage(file, "avatar");
			await setAvatarFn({ data: { avatar_url: path } });
			setForm((f) => ({
				...f,
				avatar_url: path
			}));
			setAvatarPreview(preview);
			qc.invalidateQueries({ queryKey: ["profile"] });
			toast.success("Foto atualizada com sucesso.");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Não foi possível enviar a imagem. Tente novamente.");
		} finally {
			setUploading(false);
		}
	}
	async function handleCoverUpload(file) {
		if (!file.type.startsWith("image/")) {
			toast.error("Selecione uma imagem.");
			return;
		}
		if (file.size > 8388608) {
			toast.error("Máximo 8MB.");
			return;
		}
		setUploadingCover(true);
		try {
			const { path, preview } = await uploadImage(file, "cover");
			await setCoverFn({ data: { cover_url: path } });
			setForm((f) => ({
				...f,
				cover_url: path
			}));
			setCoverPreview(preview);
			qc.invalidateQueries({ queryKey: ["profile"] });
			toast.success("Imagem de fundo atualizada com sucesso.");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Não foi possível enviar a imagem. Tente novamente.");
		} finally {
			setUploadingCover(false);
		}
	}
	async function removeCover() {
		await setCoverFn({ data: { cover_url: null } });
		setForm((f) => ({
			...f,
			cover_url: ""
		}));
		setCoverPreview("");
		qc.invalidateQueries({ queryKey: ["profile"] });
		toast.success("Imagem de fundo removida.");
	}
	const save = useMutation({
		mutationFn: async () => {
			const cleaned = {
				...form,
				handle: form.handle || null,
				bio: form.bio || null,
				avatar_url: form.avatar_url || null,
				...isAdmin ? {
					cover_url: null,
					cover_fit: void 0,
					cover_zoom: void 0
				} : {
					cover_url: form.cover_url || null,
					cover_fit: form.cover_fit,
					cover_zoom: form.cover_zoom
				},
				whatsapp: form.whatsapp || null,
				contact_email: form.contact_email || null,
				instagram: form.instagram || null,
				youtube: form.youtube || null,
				spotify: form.spotify || null,
				tiktok: form.tiktok || null,
				soundcloud: form.soundcloud || null,
				twitter: form.twitter || null,
				city: form.city || null,
				genre: form.genre || null
			};
			await updateFn({ data: cleaned });
		},
		onSuccess: () => {
			toast.success("Perfil atualizado!");
			qc.invalidateQueries({ queryKey: ["profile"] });
		},
		onError: (e) => toast.error(e.message ?? "Erro ao salvar")
	});
	const update = (k) => (v) => setForm((f) => ({
		...f,
		[k]: v
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: "Meu perfil",
				description: "Estas informações aparecem na sua página pública."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (e) => {
					e.preventDefault();
					save.mutate();
				},
				className: "space-y-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Foto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-20 w-20 overflow-hidden rounded-full border border-line bg-muted",
								children: avatarPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarPreview,
									alt: "",
									className: "h-full w-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-full w-full items-center justify-center text-ink-soft",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-8 w-8" })
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: fileRef,
									type: "file",
									accept: "image/*",
									className: "hidden",
									onChange: (e) => e.target.files?.[0] && handleAvatarUpload(e.target.files[0])
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => fileRef.current?.click(),
									disabled: uploading,
									className: "inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-60",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }),
										" ",
										uploading ? "Enviando…" : "Enviar foto"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1.5 text-[11px] text-ink-soft",
									children: "JPG/PNG até 5MB."
								})
							] })]
						})
					}),
					!isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Imagem de fundo (marca d'água)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "relative aspect-[16/9] w-full max-w-md overflow-hidden rounded-[10px] border border-line bg-muted",
									children: coverPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[#1a1024]" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: coverPreview,
											alt: "",
											className: "absolute inset-0 h-full w-full object-center opacity-20",
											style: {
												objectFit: form.cover_fit,
												transform: `scale(${form.cover_zoom / 100})`,
												transformOrigin: "center"
											}
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute inset-0 flex items-center justify-center text-xs font-semibold text-white/70",
											children: "Prévia da marca d'água"
										})
									] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex h-full w-full items-center justify-center text-xs text-ink-soft",
										children: "Nenhuma imagem de fundo"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: coverRef,
									type: "file",
									accept: "image/*",
									className: "hidden",
									onChange: (e) => e.target.files?.[0] && handleCoverUpload(e.target.files[0])
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => coverRef.current?.click(),
										disabled: uploadingCover,
										className: "inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-60",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }),
											" ",
											uploadingCover ? "Enviando…" : "Enviar imagem de fundo"
										]
									}), coverPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: removeCover,
										className: "rounded-lg border border-input px-4 py-2 text-sm font-semibold hover:bg-muted",
										children: "Remover"
									})]
								}),
								coverPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-4 md:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mb-1.5 text-xs font-semibold",
										children: "Posicionamento"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex gap-2",
										children: [{
											v: "cover",
											label: "Centralizar (preencher)"
										}, {
											v: "contain",
											label: "Encaixar (imagem inteira)"
										}].map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setForm((f) => ({
												...f,
												cover_fit: o.v
											})),
											className: `rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${form.cover_fit === o.v ? "border-primary bg-primary text-primary-foreground" : "border-input text-ink-soft hover:bg-muted hover:text-foreground"}`,
											children: o.label
										}, o.v))
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-1.5 flex items-center justify-between text-xs font-semibold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Zoom do fundo" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-ink-soft",
											children: [form.cover_zoom, "%"]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: 50,
											max: 300,
											step: 5,
											value: form.cover_zoom,
											onChange: (e) => setForm((f) => ({
												...f,
												cover_zoom: Number(e.target.value)
											})),
											className: "w-full accent-[hsl(var(--primary))]"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setForm((f) => ({
												...f,
												cover_zoom: 100
											})),
											className: "shrink-0 rounded-lg border border-input px-2 py-1 text-[11px] font-semibold hover:bg-muted",
											children: "100%"
										})]
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-ink-soft",
									children: "Tamanho ideal: 1920×1080 px (16:9), JPG/PNG até 8MB. A imagem aparece esmaecida ao fundo da sua página pública, como marca d'água."
								})
							]
						})
					}),
					isAdmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Identidade",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Nome *",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: form.artist_name,
								onChange: update("artist_name"),
								required: true
							})
						}) })
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "Identidade",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Grid, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Nome artístico *",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.artist_name,
										onChange: update("artist_name"),
										required: true
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "@nomeartistico",
									hint: "Só letras, números, _ . -",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.handle,
										onChange: update("handle"),
										placeholder: "ex: luna.vieira"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Cidade",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.city,
										onChange: update("city")
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Gênero musical",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.genre,
										onChange: update("genre"),
										placeholder: "ex: MPB, Sertanejo"
									})
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Bio (até 500 caracteres)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: form.bio,
									onChange: (e) => update("bio")(e.target.value),
									maxLength: 500,
									rows: 4,
									className: "w-full min-h-11 rounded-md border border-line bg-sheet px-3 py-2.5 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20"
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							title: "Sua página pública",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicUrlField, { handle: form.handle })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "Contato para shows",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Grid, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Telefone",
								hint: "(00)00000-0000",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: form.phone,
									onChange: (e) => setForm((f) => ({
										...f,
										phone: maskPhone(e.target.value)
									})),
									placeholder: "(11)99999-9999",
									inputMode: "tel",
									className: "w-full min-h-11 rounded-md border border-line bg-sheet px-3 py-2.5 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "E-mail de contato",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "email",
									value: form.contact_email,
									onChange: update("contact_email")
								})
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-start gap-3 rounded-md border border-line p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: form.show_whatsapp,
									onChange: (e) => setForm((f) => ({
										...f,
										show_whatsapp: e.target.checked
									})),
									className: "mt-0.5 h-4 w-4 accent-[hsl(var(--primary))]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm font-semibold",
									children: "Exibir WhatsApp para contato de shows"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs text-ink-soft",
									children: "Quando ativado, o botão de WhatsApp aparece na sua página pública (é necessário ter telefone cadastrado)."
								})] })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							title: "Redes sociais",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Grid, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Instagram",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.instagram,
										onChange: update("instagram"),
										placeholder: "@usuario"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "TikTok",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.tiktok,
										onChange: update("tiktok"),
										placeholder: "@usuario"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Twitter / X",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.twitter,
										onChange: update("twitter"),
										placeholder: "@usuario"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "YouTube",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.youtube,
										onChange: update("youtube"),
										placeholder: "https://youtube.com/@…"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Spotify",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.spotify,
										onChange: update("spotify"),
										placeholder: "https://open.spotify.com/artist/…"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "SoundCloud",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.soundcloud,
										onChange: update("soundcloud"),
										placeholder: "https://soundcloud.com/…"
									})
								})
							] })
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "submit",
						disabled: save.isPending,
						className: "inline-flex h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-violet disabled:opacity-60",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-4 w-4" }),
							" ",
							save.isPending ? "Salvando…" : "Salvar alterações"
						]
					}) })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartaoDuasEtapas, {})
		]
	});
}
function Section({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel space-y-4 p-5 sm:p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "section-title",
			children: title
		}), children]
	});
}
function Grid({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 md:grid-cols-2",
		children
	});
}
function Field({ label, hint, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-1.5 flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs font-semibold",
				children: label
			}), hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-[11px] text-ink-soft",
				children: hint
			})]
		}), children]
	});
}
function Input(props) {
	const [local, setLocal] = (0, import_react.useState)(props.value);
	const composing = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!composing.current) setLocal(props.value);
	}, [props.value]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		type: props.type ?? "text",
		value: local,
		required: props.required,
		placeholder: props.placeholder,
		lang: "pt-BR",
		autoComplete: "off",
		onCompositionStart: () => {
			composing.current = true;
		},
		onCompositionEnd: (e) => {
			composing.current = false;
			const v = e.target.value;
			setLocal(v);
			props.onChange(v);
		},
		onChange: (e) => {
			const v = e.target.value;
			setLocal(v);
			if (!composing.current) props.onChange(v);
		},
		className: "w-full min-h-11 rounded-md border border-line bg-sheet px-3 py-2.5 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20"
	});
}
function PublicUrlField({ handle }) {
	const [origin, setOrigin] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => setOrigin(window.location.origin), []);
	const slug = (handle || "").trim();
	const url = slug ? `${origin}/a/${slug}` : "";
	if (!slug) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-sm text-ink-soft",
		children: [
			"Defina seu ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "@nomeartistico" }),
			" acima e salve para gerar o link da sua página pública."
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-2 sm:flex-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				readOnly: true,
				value: url,
				onFocus: (e) => e.currentTarget.select(),
				className: "w-full rounded-md border border-line bg-muted/40 px-3 py-2 text-sm outline-none"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: async () => {
						try {
							await navigator.clipboard.writeText(url);
							toast.success("Link copiado!");
						} catch {
							toast.error("Não foi possível copiar o link.");
						}
					},
					className: "inline-flex h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-violet",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" }), " Copiar"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: url,
					target: "_blank",
					rel: "noreferrer",
					className: "inline-flex h-11 items-center gap-2 rounded-md border border-line bg-sheet px-4 text-sm font-medium hover:border-ink-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" }), " Abrir"]
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: shareTargets(url).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: s.href,
				target: "_blank",
				rel: "noreferrer",
				className: "rounded-full border border-input px-3 py-1.5 text-xs font-semibold hover:bg-muted",
				children: s.label
			}, s.label))
		})]
	});
}
export { ProfilePage as component };
