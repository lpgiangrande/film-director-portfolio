/**
 * Turns any Vimeo link into an embeddable player URL.
 *   https://vimeo.com/341833479            -> https://player.vimeo.com/video/341833479
 *   https://vimeo.com/341833479/abc123def  -> https://player.vimeo.com/video/341833479?h=abc123def (unlisted video)
 *   https://player.vimeo.com/video/341833479?... -> unchanged
 * Anything else is returned trimmed, unchanged.
 * Same logic client side in public/js/project-editor.js (toVimeoEmbed).
 */
const MAX_VIMEO_URL_LENGTH = 2048;
const VIMEO_HOSTS = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com']);

function isDigits(value) {
    if (!value) return false;
    for (const char of value) {
        if (char < '0' || char > '9') return false;
    }
    return true;
}

function isAlphaNumeric(value) {
    if (!value) return false;
    for (const char of value) {
        if (!((char >= '0' && char <= '9') || (char.toLowerCase() >= 'a' && char.toLowerCase() <= 'z'))) {
            return false;
        }
    }
    return true;
}

function parseVimeoUrl(input) {
    if (typeof input !== 'string') return null;

    const value = input.trim();
    if (!value || value.length > MAX_VIMEO_URL_LENGTH) return null;

    const candidate = value.startsWith('//')
        ? `https:${value}`
        : value.includes('://') ? value : `https://${value}`;

    let parsed;
    try {
        parsed = new URL(candidate);
    } catch {
        return null;
    }

    if (!['http:', 'https:'].includes(parsed.protocol) || !VIMEO_HOSTS.has(parsed.hostname.toLowerCase())) {
        return null;
    }

    const segments = parsed.pathname.split('/').filter(Boolean);
    if (parsed.hostname.toLowerCase() === 'player.vimeo.com') {
        if (segments[0] !== 'video' || !isDigits(segments[1])) return null;
        return { id: segments[1], hash: null, isPlayerUrl: true };
    }

    let idIndex = -1;
    for (let index = segments.length - 1; index >= 0; index--) {
        if (isDigits(segments[index])) {
            idIndex = index;
            break;
        }
    }
    if (idIndex === -1) return null;

    const possibleHash = segments[idIndex + 1];
    return {
        id: segments[idIndex],
        hash: isAlphaNumeric(possibleHash) ? possibleHash : null,
        isPlayerUrl: false,
    };
}

function toVimeoEmbed(url) {
    const value = typeof url === 'string' ? url.trim() : '';
    if (!value || value.length > MAX_VIMEO_URL_LENGTH) return value;

    const parsed = parseVimeoUrl(value);
    if (!parsed || parsed.isPlayerUrl) return value;

    return `https://player.vimeo.com/video/${parsed.id}${parsed.hash ? `?h=${parsed.hash}` : ''}`;
}

export default toVimeoEmbed;
