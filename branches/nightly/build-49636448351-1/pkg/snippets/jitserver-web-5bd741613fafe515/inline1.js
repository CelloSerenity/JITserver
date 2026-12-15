
export function downloadPairingFile(bytes) {
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/xml' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pairingFile.plist';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
