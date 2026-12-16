import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/cargando.html")({
  beforeLoad: () => {
    throw redirect({ to: "/", search: {}, statusCode: 301 });
  },
});
