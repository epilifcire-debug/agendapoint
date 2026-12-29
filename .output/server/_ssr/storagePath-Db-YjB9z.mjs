// node_modules/.nitro/vite/services/ssr/assets/storagePath-Db-YjB9z.js
var IMAGES_BUCKET = "avatars";
/**
* Stored image values can be either a storage object path ("<uid>/avatar-123.jpg")
* or a legacy absolute URL (older rows kept long-lived signed URLs).
* This normalizes both into { path, url }.
*/
function resolveStoredImage(value) {
	const v = (value ?? "").trim();
	if (!v) return {
		path: null,
		url: null
	};
	if (!/^https?:\/\//i.test(v)) return {
		path: v.replace(/^\/+/, ""),
		url: null
	};
	const m = v.match(/\/storage\/v1\/object\/(?:sign|public|authenticated)\/([^/]+)\/(.+)$/i);
	if (m && m[1] === "avatars" && m[2]) return {
		path: decodeURIComponent(m[2].split("?")[0]),
		url: null
	};
	return {
		path: null,
		url: v
	};
}
export { IMAGES_BUCKET, resolveStoredImage };
