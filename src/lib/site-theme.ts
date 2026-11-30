export const themeStorageKey = "sql-course.theme";
export const themeChangeEvent = "sql-course-theme-change";
export const darkPreference = "(prefers-color-scheme: dark)";

// Apply a saved preference before paint, without changing the static HTML response.
export const themeBootScript = `try{const t=localStorage.getItem(${JSON.stringify(themeStorageKey)});if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch{}`;