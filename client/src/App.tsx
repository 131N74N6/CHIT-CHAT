import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./cores/query-client_core";
import { RouterProvider } from "@tanstack/react-router";
import { router } from "./routes";

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
        </QueryClientProvider>
    );
}