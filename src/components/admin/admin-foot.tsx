import { AdminFootLinks } from "./admin-foot-links";

/** The foot of an admin page below 1024 px, where the side menu's foot doesn't show (specs/029-admin-pages FR-015). */
export function AdminFoot({ userName }: { userName: string }) {
  return (
    <footer data-slot="admin-foot" className="flex flex-col border-t border-pomegranate/[.12] bg-card px-4 pt-5 pb-10 text-sm text-muted-foreground lg:hidden">
      <AdminFootLinks userName={userName} />
    </footer>
  );
}
