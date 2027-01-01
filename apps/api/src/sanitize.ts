import sanitizeHtml from "sanitize-html";

const colorValue = [
  /^#[0-9a-f]{3,8}$/i,
  /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(,\s*(0|1|0?\.\d+)\s*)?\)$/i,
];

/**
 * Sanitiza o HTML do editor preservando a formatação que a toolbar gera
 * (cor, destaque, fonte, tamanho, alinhamento, entrelinha e task lists),
 * que antes era removida silenciosamente ao salvar.
 */
export function sanitizeHtmlContent(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      "img",
      "h1",
      "h2",
      "h3",
      "figure",
      "figcaption",
      "input",
      "label",
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      "*": ["style"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      a: ["href", "name", "target", "rel"],
      ul: ["data-type"],
      li: ["data-type", "data-checked"],
      input: ["type", "checked", "disabled"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
    },
    allowedStyles: {
      "*": {
        color: colorValue,
        "background-color": colorValue,
        "text-align": [/^(left|right|center|justify)$/],
        "font-size": [/^\d+(\.\d+)?(px|em|rem|%)$/],
        "font-family": [/^[\w\s,'"-]+$/],
        "line-height": [/^\d+(\.\d+)?(px|em|rem|%)?$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    transformTags: {
      // Só checkboxes (task lists) sobrevivem; outros inputs viram span vazio.
      input: (tagName, attribs) =>
        attribs.type === "checkbox"
          ? {
              tagName,
              attribs: {
                type: "checkbox",
                disabled: "disabled",
                ...(attribs.checked !== undefined ? { checked: "checked" } : {}),
              },
            }
          : { tagName: "span", attribs: {} },
    },
  });
}
