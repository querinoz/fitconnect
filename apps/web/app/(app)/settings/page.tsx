import { redirect } from "next/navigation";

/** /settings had no index page (404). Settings live in sub-pages; open the first one. */
export default function SettingsIndexPage() {
  redirect("/settings/appearance");
}
