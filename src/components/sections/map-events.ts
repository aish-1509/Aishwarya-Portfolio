/**
 * Asking the intelligence map to show a node — from ⌘K, or anywhere else. On
 * /story (where the map lives, 19 Nov) the map selects it in place (and brings itself into view); from
 * any other page the request waits in session storage until the map mounts.
 * A plain module, so the palette doesn't pull the map's code into every page.
 */

export const MAP_SELECT = "map-select";
export const MAP_PENDING = "map-pending";

export function requestMapNode(id: string, navigate: (href: string) => void) {
  if (window.location.pathname === "/lab/instruments" && document.getElementById("skills")) {
    window.dispatchEvent(new CustomEvent<string>(MAP_SELECT, { detail: id }));
    return;
  }
  try {
    sessionStorage.setItem(MAP_PENDING, id);
  } catch {}
  navigate("/lab/instruments#skills");
}
