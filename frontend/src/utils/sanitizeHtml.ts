const allowedTags = new Set([
  "A",
  "B",
  "BLOCKQUOTE",
  "BR",
  "CAPTION",
  "CODE",
  "DEL",
  "DIV",
  "EM",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "HR",
  "I",
  "LI",
  "OL",
  "P",
  "PRE",
  "S",
  "SMALL",
  "SPAN",
  "STRONG",
  "SUB",
  "SUP",
  "TABLE",
  "TBODY",
  "TD",
  "TFOOT",
  "TH",
  "THEAD",
  "TR",
  "U",
  "UL",
]);

const blockedTags = new Set([
  "EMBED",
  "IFRAME",
  "MATH",
  "NOSCRIPT",
  "OBJECT",
  "SCRIPT",
  "STYLE",
  "SVG",
  "TEMPLATE",
]);

export function sanitizeHtml(html: string) {
  const document = new DOMParser().parseFromString(html, "text/html");
  sanitizeChildren(document.body);
  return document.body.innerHTML;
}

function sanitizeChildren(parent: ParentNode) {
  for (const node of Array.from(parent.childNodes)) {
    if (node.nodeType !== Node.ELEMENT_NODE) continue;

    const element = node as Element;
    const tagName = element.tagName;

    if (blockedTags.has(tagName)) {
      element.remove();
      continue;
    }

    sanitizeChildren(element);

    if (!allowedTags.has(tagName)) {
      element.replaceWith(...Array.from(element.childNodes));
      continue;
    }

    sanitizeAttributes(element);
  }
}

function sanitizeAttributes(element: Element) {
  const tagName = element.tagName;

  for (const attribute of Array.from(element.attributes)) {
    const name = attribute.name.toLowerCase();
    const allowed =
      name === "title" ||
      (tagName === "A" && name === "href") ||
      ((tagName === "TD" || tagName === "TH") && ["colspan", "rowspan", "scope"].includes(name));

    if (!allowed || (name === "href" && !isSafeLink(attribute.value))) {
      element.removeAttribute(attribute.name);
    }
  }

  if (tagName === "A" && element.hasAttribute("href")) {
    element.setAttribute("rel", "noopener noreferrer");
  }
}

function isSafeLink(href: string) {
  try {
    const url = new URL(href, window.location.origin);
    return ["http:", "https:", "mailto:"].includes(url.protocol);
  } catch {
    return false;
  }
}
