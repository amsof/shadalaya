/** Ignores case and accents, so `jose` finds José. */
export const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
