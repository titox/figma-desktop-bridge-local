function isLibraryRef(reference) {
    const bare = reference.replace(/^\{|\}$/g, "");
    return bare.startsWith("__library:") || bare === "unknown";
}
export function renderComposed(composed, r) {
    if (composed.colorOpaque === false) {
        return {
            kind: "fallback",
            reason: "its color is semi-transparent, and Figma keeps that color's own alpha instead of applying the opacity",
        };
    }
    let color;
    if ("reference" in composed.color) {
        if (isLibraryRef(composed.color.reference))
            return { kind: "fallback", reason: "its color is a library variable" };
        color = r.ref(composed.color.reference);
    }
    else {
        color = r.colorLiteral(composed.color.literal);
    }
    if (!color)
        return { kind: "fallback", reason: "its color reference could not be named in this format" };
    let opacity;
    if ("reference" in composed.opacity) {
        if (isLibraryRef(composed.opacity.reference))
            return { kind: "fallback", reason: "its opacity is a library variable" };
        const name = r.ref(composed.opacity.reference);
        if (!name)
            return { kind: "fallback", reason: "its opacity reference could not be named in this format" };
        opacity = { ref: name };
    }
    else {
        opacity = { percent: composed.opacity.literal };
    }
    return { kind: "expression", text: r.build(color, opacity) };
}
/** Trim float noise: 50 → "50", 33.33333 → "33.333". */
export function num(n) {
    return String(Math.round(n * 1000) / 1000);
}
/** The literal to emit when a composed color falls back (resolved color). */
export function composedFallbackNote(path, formatName, reason, value) {
    return value.literal !== undefined
        ? `${path.join(".")} in ${formatName}: exported as its resolved color because ${reason}.`
        : `Skipped ${path.join(".")} in ${formatName} — ${reason}, and no resolved color is available.`;
}
/**
 * True when a reference points at a token in THIS export. A composed color
 * whose primitive isn't exported (e.g. collectionIds scoped to the semantic
 * set) must fall back to its resolved color, not reference a variable that
 * is never declared.
 */
export function referenceInExport(reference, tokenIndex) {
    return tokenIndex.has(reference.replace(/^\{|\}$/g, ""));
}
//# sourceMappingURL=composed-color.js.map