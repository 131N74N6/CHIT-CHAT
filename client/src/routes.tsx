import {
    createRootRouteWithContext,
    createRoute,
    createRouter,
    Outlet,
    redirect
} from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { queryClient } from "./cores/query-client_core";
import { currentUserQueryOptions } from "./auths/auth_query";
import Loading from "./loading/Loading";
import SignIn from "./auths/SignIn";
import SignUp from "./auths/SignUp";
import Home from "./users/Home";
import Settings from "./settings/Settings";
import YourProfile from "./auths/YourProfile";
import AvailableGroup from "./groups/AvailableGroup";
import CreateGroup from "./groups/CreateGroup";
import JoinGroup from "./group-members/JoinGroup";
import Chatbot from "./chatbots/Chatbot";

interface RouterContext {
    queryClient: QueryClient;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
    component: () => <Outlet/>
});

const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    beforeLoad: () => {
        throw redirect({ to: "/home" });
    }
});

const signInRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/sign-in",
    component: SignIn
});

const signUpRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/sign-up",
    component: SignUp
});

const authenticatedRoute = createRoute({
    getParentRoute: () => rootRoute,
    id: "_authenticated",
    beforeLoad: async ({ context }) => {
        const user = await context.queryClient
        .query({ ...currentUserQueryOptions })
        .catch(() => null);

        if (!user?.id) {
            throw redirect({ to: "/sign-in" });
        }
    }
});

const homeRoute = createRoute({
    getParentRoute: () => authenticatedRoute,
    path: "/home",
    component: Home
});

const settingsRoute = createRoute({
    getParentRoute: () => authenticatedRoute,
    path: "/settings",
    component: Settings
});

const profileRoute = createRoute({
    getParentRoute: () => authenticatedRoute,
    path: "/profile",
    component: YourProfile
});

const groupsRoute = createRoute({
    getParentRoute: () => authenticatedRoute,
    path: "/groups",
    component: AvailableGroup
});

const groupCreateRoute = createRoute({
    getParentRoute: () => authenticatedRoute,
    path: "/group/create",
    component: CreateGroup
});

const groupJoinRoute = createRoute({
    getParentRoute: () => authenticatedRoute,
    path: "/group/join",
    component: JoinGroup
});

const chatbotRoute = createRoute({
    getParentRoute: () => authenticatedRoute,
    path: "/chatbot",
    component: Chatbot
});

const catchAllRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "$",
    beforeLoad: () => {
        throw redirect({ to: "/sign-in" });
    }
});

const routeTree = rootRoute.addChildren([
    indexRoute,
    signInRoute,
    signUpRoute,
    authenticatedRoute.addChildren([
        homeRoute,
        settingsRoute,
        profileRoute,
        groupsRoute,
        groupCreateRoute,
        groupJoinRoute,
        chatbotRoute
    ]),
    catchAllRoute
]);

export const router = createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: "intent",        // preload saat hover/focus Link
    defaultPreloadStaleTime: 0,
    defaultPendingMs: 0,             // tampilkan spinner segera saat cek session (perilaku lama)
    defaultPendingComponent: () => (
        <div className="bg-white flex justify-center items-center h-screen">
            <Loading />
        </div>
    ),
    scrollRestoration: true
});

declare module "@tanstack/react-router" {
    interface Register {
        router: typeof router;
    }
}