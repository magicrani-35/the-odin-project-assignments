var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { initHomePage } from "../pages/home.js";
import { initAuth } from "./api/auth.js";
import { initProfilePage } from "../pages/profile.js";
(() => __awaiter(void 0, void 0, void 0, function* () {
    // Prevent double execution
    if (window._appInitialized)
        return;
    window._appInitialized = true;
    console.log("[APP] Starting initialization...");
    // 1. Initialize Auth
    yield initAuth();
    console.log("[APP] Auth check complete.");
    // 2. Page-Specific Initialization
    const isProfilePage = window.location.pathname.includes("myProfile");
    if (isProfilePage) {
        console.log("[APP] Initializing Profile Page...");
        yield initProfilePage();
    }
    else {
        console.log("[APP] Initializing Home Page...");
        yield initHomePage();
    }
    // Explicitly check for historyList if not already initialized by pages
    const historyList = document.getElementById("historyList");
    if (historyList && historyList.children.length === 0) {
        const { loadSearchHistory } = yield import("./api/history.js");
        yield loadSearchHistory(historyList);
    }
    // Global refresh-history event
    document.addEventListener("refresh-history", () => __awaiter(void 0, void 0, void 0, function* () {
        const historyList = document.getElementById("historyList");
        if (historyList) {
            yield initProfilePage();
        }
    }));
    console.log("[APP] Initialized.");
}))();
// Global events for login/logout
document.addEventListener("user-logged-in", () => __awaiter(void 0, void 0, void 0, function* () {
    console.log("Global Event: user-logged-in received");
    if (window.location.pathname.includes("myProfile")) {
        yield initProfilePage();
    }
}));
document.addEventListener("user-logged-out", () => {
    console.log("Global Event: user-logged-out received");
    const container = document.getElementById("favorites") ||
        document.getElementById("movieList");
    if (container)
        container.innerHTML = "";
});
