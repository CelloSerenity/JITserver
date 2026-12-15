
export async function sendDeveloperDiskImageTss(endpoint, body) {
    const url = new URL(endpoint);
    const localhost = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((url.protocol !== "https:" && !(url.protocol === "http:" && localhost)) ||
        url.username || url.password || url.search || url.hash) {
        throw new Error("Use an HTTPS signing proxy URL without credentials or query parameters.");
    }
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/xml; charset=utf-8" },
        body,
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(35000),
    });
    if (!response.ok) throw new Error("Signing proxy returned HTTP " + response.status);
    return response.text();
}
