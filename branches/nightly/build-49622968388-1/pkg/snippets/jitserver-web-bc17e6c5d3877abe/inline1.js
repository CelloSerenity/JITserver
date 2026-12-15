
export async function downloadDdiAsset(url) {
    const response = await fetch(url, {
        credentials: "omit",
        signal: AbortSignal.timeout(90000),
    });
    if (!response.ok) throw new Error("Image download returned HTTP " + response.status);
    const data = new Uint8Array(await response.arrayBuffer());
    if (!data.length) throw new Error("Image download was empty");
    return data;
}
