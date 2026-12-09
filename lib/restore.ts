/**
 * The page is prerendered with the starting data. When this browser has saved changes, showing that
 * first and swapping it a moment later would flicker. So a script in <head> marks the page as
 * "restoring", CSS keeps the content hidden (see globals.css), and DataProvider removes the mark once
 * the saved data is on screen.
 */
export const DATA_KEY = "dashy:data";
export const RESTORING = "data-restoring";

export const RESTORE_SCRIPT = `try{if(localStorage.getItem("${DATA_KEY}"))document.documentElement.setAttribute("${RESTORING}","")}catch(e){}`;
