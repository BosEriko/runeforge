export type ThemeMode = "light" | "dark";

export const THEME_COOKIE = "theme-mode";

export const THEME_SCRIPT = `try{var m=document.cookie.match(/(?:^|;\\s*)${THEME_COOKIE}=(light|dark)/);document.documentElement.dataset.theme=m?m[1]:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}`;

export const CONTAINER_WIDTH = 1152;
