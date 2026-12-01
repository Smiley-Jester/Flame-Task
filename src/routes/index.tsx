import { createFileRoute } from "@tanstack/react-router";
import { Ember } from "@/components/planner/Ember";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <Ember />;
}
