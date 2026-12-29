// node_modules/.nitro/vite/services/ssr/assets/share-C2rfFbl2.js
function shareTargets(url, text = "Confira minha agenda de shows:") {
	const u = encodeURIComponent(url);
	const t = encodeURIComponent(text);
	return [
		{
			label: "WhatsApp",
			href: `https://wa.me/?text=${t}%20${u}`
		},
		{
			label: "Telegram",
			href: `https://t.me/share/url?url=${u}&text=${t}`
		},
		{
			label: "Twitter / X",
			href: `https://twitter.com/intent/tweet?url=${u}&text=${t}`
		},
		{
			label: "Facebook",
			href: `https://www.facebook.com/sharer/sharer.php?u=${u}`
		}
	];
}
function toUrl(value, base) {
	const v = value.trim();
	if (!v) return "";
	if (/^https?:\/\//i.test(v)) return v;
	return base + v.replace(/^@/, "");
}
function socialLinks(p) {
	const out = [];
	const push = (label, value, base) => {
		if (!value) return;
		const href = toUrl(value, base);
		if (href) out.push({
			label,
			href
		});
	};
	push("Instagram", p.instagram, "https://instagram.com/");
	push("TikTok", p.tiktok, "https://tiktok.com/@");
	push("Twitter / X", p.twitter, "https://x.com/");
	push("YouTube", p.youtube, "https://youtube.com/@");
	push("Spotify", p.spotify, "https://open.spotify.com/search/");
	push("SoundCloud", p.soundcloud, "https://soundcloud.com/");
	if (p.whatsapp) {
		const digits = p.whatsapp.replace(/\D/g, "");
		if (digits) out.push({
			label: "WhatsApp",
			href: `https://wa.me/${digits}`
		});
	}
	return out;
}
export { socialLinks as n, shareTargets as t };
