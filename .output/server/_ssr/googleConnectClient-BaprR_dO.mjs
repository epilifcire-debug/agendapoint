// node_modules/.nitro/vite/services/ssr/assets/googleConnectClient-BaprR_dO.js
var GOOGLE_CONNECT_MESSAGE = {
	complete: "googleCalendarOAuthComplete",
	failed: "googleCalendarOAuthFailed"
};
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function connectAppUser(opts) {
	const { connectorId, start, verify, openMode = "popup" } = opts;
	const popup = openMode === "tab" ? window.open("", "_blank") : window.open("", "google-oauth", "width=520,height=680");
	if (!popup) return {
		success: false,
		connectorId,
		error: "Popup bloqueado. Permita popups e tente novamente."
	};
	let settled = false;
	const completion = new Promise((resolve) => {
		const finish = (result) => {
			if (settled) return;
			settled = true;
			window.removeEventListener("message", onMessage);
			clearInterval(closeTimer);
			clearInterval(pollTimer);
			resolve(result);
		};
		const onMessage = (event) => {
			if (event.origin !== window.location.origin) return;
			const data = event.data;
			if (!data || data.connectorId !== connectorId) return;
			if (data.type === GOOGLE_CONNECT_MESSAGE.complete) {
				try {
					popup.close();
				} catch {}
				finish({
					success: true,
					connectorId
				});
			} else if (data.type === GOOGLE_CONNECT_MESSAGE.failed) {
				try {
					popup.close();
				} catch {}
				finish({
					success: false,
					connectorId,
					error: data.error || "Não foi possível concluir a autorização."
				});
			}
		};
		window.addEventListener("message", onMessage);
		const pollTimer = setInterval(async () => {
			if (!verify || settled) return;
			try {
				if (await verify()) {
					try {
						popup.close();
					} catch {}
					finish({
						success: true,
						connectorId
					});
				}
			} catch {}
		}, 2500);
		const closeTimer = setInterval(async () => {
			if (settled || !popup.closed) return;
			clearInterval(closeTimer);
			if (verify) for (let i = 0; i < 4; i++) {
				try {
					if (await verify()) return finish({
						success: true,
						connectorId
					});
				} catch {}
				await sleep(1e3);
			}
			finish({
				success: false,
				connectorId,
				error: "Janela fechada antes de concluir. Tente novamente."
			});
		}, 500);
	});
	try {
		const { authorizationUrl } = await start(window.location.origin);
		popup.location.href = authorizationUrl;
	} catch (e) {
		try {
			popup.close();
		} catch {}
		return {
			success: false,
			connectorId,
			error: e instanceof Error ? e.message : "Falha ao iniciar a autorização"
		};
	}
	return await completion;
}
export { connectAppUser as n, GOOGLE_CONNECT_MESSAGE as t };
