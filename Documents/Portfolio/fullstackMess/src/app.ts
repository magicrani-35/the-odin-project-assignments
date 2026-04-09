import { initHomePage } from "../pages/home.js";
import { initAuth } from "./api/auth.js";
import { initProfilePage } from "../pages/profile.js";

(async () => {
    // Prevent double execution
    if ((window as any)._appInitialized) return;
    (window as any)._appInitialized = true;

    console.log("[APP] Starting initialization...");

    // 1. Initialize Auth
    await initAuth();
    console.log("[APP] Auth check complete.");

    // 2. Page-Specific Initialization
    const isProfilePage = window.location.pathname.includes("myProfile");

    if (isProfilePage) {
        console.log("[APP] Initializing Profile Page...");
        await initProfilePage();
    } else {
        console.log("[APP] Initializing Home Page...");
        await initHomePage();
    }

    // Explicitly check for historyList if not already initialized by pages
    const historyList = document.getElementById("historyList");
    if (historyList && historyList.children.length === 0) {
        const { loadSearchHistory } = await import("./api/history.js");
        await loadSearchHistory(historyList);
    }

    // Global refresh-history event
    document.addEventListener("refresh-history", async () => {
        const historyList = document.getElementById("historyList");
        if (historyList) {
            await initProfilePage();
        }
    });
    console.log("[APP] Initialized.");
})();

// Global events for login/logout
document.addEventListener("user-logged-in", async () => {
    console.log("Global Event: user-logged-in received");
    if (window.location.pathname.includes("myProfile")) {
        await initProfilePage();
    }
});

document.addEventListener("user-logged-out", () => {
    console.log("Global Event: user-logged-out received");
    const container =
        document.getElementById("favorites") ||
        document.getElementById("movieList");
    if (container) container.innerHTML = "";
});