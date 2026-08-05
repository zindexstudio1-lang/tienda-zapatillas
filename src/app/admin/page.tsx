import { redirect } from "next/navigation";

export default function AdminPage() {
  // Si alguien entra a /admin, lo pateamos automáticamente al login
  redirect("/admin/login");
}