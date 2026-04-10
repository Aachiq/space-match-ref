const UNITLESS_PROPS = new Set([
  "fontWeight",
  "lineHeight",
  "opacity",
  "zIndex",
  "flex",
  "order",
  "flexGrow",
  "flexShrink",
  "gridRow",
  "gridColumn",
  "columnCount",
  "widows",
  "orphans",
  "tabSize",
]);

function camelToKebab(str: string): string {
  return str.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
}

function cssValue(key: string, val: string | number): string {
  if (typeof val === "number" && val !== 0 && !UNITLESS_PROPS.has(key)) {
    return val + "px";
  }
  return String(val);
}

function styleObjectToString(
  entries: Array<[string, string | number]>,
): string {
  return entries
    .map(([k, v]) => `${camelToKebab(k)}:${cssValue(k, v)}`)
    .join(";");
}

function safeParseStyleEntries(
  raw: string,
): Array<[string, string | number]> | null {
  const entries: Array<[string, string | number]> = [];
  const propPattern =
    /(\w+)\s*:\s*(?:'([^']*)'|"([^"]*)"|(-?[\d.]+))/g;
  let match;
  while ((match = propPattern.exec(raw)) !== null) {
    const key = match[1];
    const strVal = match[2] ?? match[3];
    const numVal = match[4];
    if (strVal !== undefined) {
      entries.push([key, strVal]);
    } else if (numVal !== undefined) {
      entries.push([key, Number(numVal)]);
    }
  }
  return entries.length > 0 ? entries : null;
}

function findMatchingBraces(source: string, start: number): number {
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    if (source[i] === "{") depth++;
    else if (source[i] === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

export function preprocessMdxToHtml(source: string): string {
  let result = source;

  const frontmatterMatch = result.match(/^---[\s\S]*?---\n*/);
  if (frontmatterMatch) {
    result = result.slice(frontmatterMatch[0].length);
  }

  let output = "";
  let cursor = 0;
  const marker = "style={{";

  while (cursor < result.length) {
    const idx = result.indexOf(marker, cursor);
    if (idx === -1) {
      output += result.slice(cursor);
      break;
    }

    output += result.slice(cursor, idx);

    const innerStart = idx + marker.length;
    const innerEnd = findMatchingBraces(
      result,
      idx + "style=".length,
    );

    if (innerEnd === -1) {
      output += result.slice(idx);
      break;
    }

    const outerEnd = innerEnd + 1;
    const inner = result.slice(innerStart, innerEnd - 1);
    const entries = safeParseStyleEntries(inner);

    if (entries) {
      output += `style="${styleObjectToString(entries)}"`;
    } else {
      output += result.slice(idx, outerEnd);
    }

    cursor = outerEnd;
  }

  return output;
}
