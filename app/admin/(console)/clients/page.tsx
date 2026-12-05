import { redirect } from "next/navigation";

// Clients are listed in the sidebar and on Home
export default function ClientsIndex() {
  redirect("/admin");
}
