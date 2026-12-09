import { AppShell } from "../../components/layout/AppShell";
import { UserSettings } from "../../components/settings/UserSettings";

export function UserSettingsPage() {
  return (
    <AppShell title="User settings">
      <UserSettings />
    </AppShell>
  );
}
