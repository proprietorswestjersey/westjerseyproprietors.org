export const siteName = "Council of Proprietors of West Jersey";

export const siteDescription =
  "The Council of Proprietors of West Jersey: its history, how it works, and the 1677 Concessions and Agreements.";

export interface NavItem {
  readonly href: string;
  readonly label: string;
}

export const tabs: readonly NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/council", label: "The Council" },
  { href: "/concessions", label: "Concessions" },
  { href: "/resources", label: "Resources" },
];

export const sourceLine =
  "Text from the 1964 pamphlet “West Jersey Proprietors and Council of Proprietors”, Revell Press, Burlington, New Jersey.";

/** Whether `href` is the current tab for `pathname`. */
export function isCurrentTab(href: string, pathname: string): boolean {
  const path = pathname.replace(/\/$/, "") || "/";
  return href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
}
