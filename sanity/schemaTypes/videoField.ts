import { defineField, type FileRule } from "sanity";

const MB = 1024 * 1024;

/** Soft warning (does not block publishing) when a video is bigger than its budget. */
function sizeBudget(rule: FileRule, maxMb: number) {
  return rule
    .custom(async (value, context) => {
      const ref = value?.asset?._ref;
      if (!ref) return true;
      const size = await context
        .getClient({ apiVersion: "2026-11-01" })
        .fetch<number | null>("*[_id == $id][0].size", { id: ref });
      if (size && size > maxMb * MB) {
        return `This file is ${(size / MB).toFixed(1)} MB. Keep it under ${maxMb} MB so the site stays fast (see "Making videos small" in the editing guide).`;
      }
      return true;
    })
    .warning();
}

/**
 * A video field: MP4 (required) + optional WebM + poster image + description.
 * The front end plays WebM first when present, then MP4, and shows the poster instantly.
 */
export function videoField(opts: { name: string; title: string; maxMb: number; description?: string; group?: string; required?: boolean }) {
  const required = opts.required !== false;
  return defineField({
    name: opts.name,
    title: opts.title,
    description: opts.description,
    group: opts.group,
    type: "object",
    options: { collapsible: false },
    fields: [
      defineField({
        name: "mp4",
        title: "Video file (MP4)",
        type: "file",
        options: { accept: "video/mp4" },
        description: `H.264 MP4, sound off. Aim for under ${opts.maxMb} MB.`,
        validation: (rule) => (required ? [rule.required().error("Upload an MP4 video."), sizeBudget(rule, opts.maxMb)] : sizeBudget(rule, opts.maxMb)),
      }),
      defineField({
        name: "webm",
        title: "Video file (WebM) — optional",
        type: "file",
        options: { accept: "video/webm" },
        description: "Optional smaller copy. Browsers that support WebM load it first.",
        validation: (rule) => sizeBudget(rule, opts.maxMb),
      }),
      defineField({
        name: "poster",
        title: "Poster image",
        type: "image",
        options: { hotspot: true },
        description: "A still frame shown instantly while the video loads. Pick the most striking frame.",
        validation: (rule) => (required ? rule.required().error("Add a poster image.") : rule),
      }),
      defineField({
        name: "alt",
        title: "Short description",
        type: "string",
        description: "What happens in the video, in one sentence (for screen readers and Google).",
      }),
    ],
  });
}
