// Shared by the root layout (server) and the theme toggle (client).
export const THEME_KEY = "techjobs-roadmap-theme";

/** Runs before the page paints: the stored choice, else the system setting. */
export const THEME_SCRIPT =
  `(function(){var t=null;try{t=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch(e){}` +
  `document.documentElement.classList.toggle("dark",t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))})()`;
