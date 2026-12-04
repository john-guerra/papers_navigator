import { isEntry } from "./followed.js";
import { cleanNotes } from "./notes.js";
import { cleanRatings } from "./ratings.js";
import { cleanDisliked } from "./disliked.js";
import { cleanAttended } from "./attended.js";

/**
 * My Papers export format v2: hand-added papers, watch rules and exceptions together (#49),
 * paper notes (#152, `{paperId: text}`, on any paper) and ratings (#203, `{paperId: 1..5}`);
 * older versions ignore the fields they don't know. `conference` (#242, `{id, name}` from the
 * config) records where the file came from, so another conference's site can refuse it.
 */
export function exportMyPapers({
  followed,
  rules = [],
  exceptions = [],
  notes = {},
  ratings = {},
  disliked = {},
  attended = {},
  conference,
}) {
  return JSON.stringify(
    {
      version: 2,
      ...(conference?.id && {
        conference: { id: conference.id, name: conference.name },
      }),
      followed,
      rules,
      exceptions,
      notes,
      ratings,
      disliked,
      attended,
    },
    null,
    2,
  );
}

/**
 * Note shown by Export when the file will carry private text, "My research" abstracts (#27) or
 * paper notes (#152): they stay out of share links, so the export is the one place they leave
 * the browser. "" when there are none.
 */
export function exportNote(
  rules = [],
  notes = {},
  ratings = {},
  attended = {},
) {
  const parts = [
    Object.keys(notes).length && "your notes",
    Object.keys(ratings).length && "your ratings",
    Object.keys(attended).length && "the papers you attended",
    rules.some((r) => r.research?.length) &&
      "the abstracts of your research topics",
  ].filter(Boolean);
  return parts.length ? `Includes ${parts.join(" and ")}` : "";
}

/**
 * Reads an exported My Papers file: v2 objects or the original plain list of followed papers.
 * Throws on anything else, so imports fail loudly instead of silently changing the list.
 * With `conference` (this site's `{id}`), also throws on a file from another conference (#242);
 * files without a conference (exported before #242) import as before.
 */
export function parseMyPapersFile(text, { conference } = {}) {
  const data = JSON.parse(text);
  const from = data?.conference;
  if (
    conference?.id &&
    typeof from?.id === "string" &&
    from.id !== conference.id
  ) {
    const name =
      typeof from.name === "string" && from.name.trim()
        ? from.name.trim()
        : from.id;
    throw new Error(
      `This file is from ${name}. Open it on that conference's Papers Navigator.`,
    );
  }
  const papers = Array.isArray(data) ? data : data?.followed;
  if (Array.isArray(papers) && !papers.every(isEntry))
    throw new Error("Some papers in this file are missing their id.");
  if (Array.isArray(data))
    return {
      followed: data,
      rules: [],
      exceptions: [],
      notes: {},
      ratings: {},
      disliked: {},
      attended: {},
    };
  if (data && Array.isArray(data.followed))
    return {
      followed: data.followed,
      rules: Array.isArray(data.rules) ? data.rules : [],
      exceptions: Array.isArray(data.exceptions) ? data.exceptions : [],
      notes: cleanNotes(data.notes),
      ratings: cleanRatings(data.ratings),
      disliked: cleanDisliked(data.disliked),
      attended: cleanAttended(data.attended),
    };
  throw new Error("This file is not a My Papers export.");
}
