// Short text that can hold `[text](href)` links: place notes on /travels,
// and a project's `with` line.

export type NotePart = { text: string; href?: string };

/** Splits text into plain text and `[text](href)` link parts. */
export const noteParts = (note: string): NotePart[] =>
	note
		.split(/(\[[^\]]+\]\([^)\s]+\))/)
		.filter(Boolean)
		.map((part) => {
			const match = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
			return match ? { text: match[1], href: match[2] } : { text: part };
		});

export const isExternal = (href: string) => /^https?:\/\//.test(href);
