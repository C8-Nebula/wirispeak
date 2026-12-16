import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/respuesta.html")({
  beforeLoad: () => {
    throw redirect({ to: "/", search: {}, statusCode: 301 });
  },
});
