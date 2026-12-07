import { Badge } from "@/components/ui/badge";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useCurationActions } from "@/features/curation/use-curation-actions";
import { useSubscriptionActions } from "@/features/curation/use-subscription-actions";
import { usePreferences } from "@/features/preferences/preferences-context";
import { LINK_HOSTS } from "@/features/reports/schema";

import { AuthorList } from "./AuthorList";
import { BrowseListsDialog } from "./BrowseListsDialog";
import { SettingsSection } from "./SettingsSection";
import { SubscribeDialog } from "./SubscribeDialog";
import { SubscribedLists } from "./SubscribedLists";

function Subscriptions() {
  const { subscriptions } = usePreferences();
  const { subscribe, unsubscribe } = useSubscriptionActions();
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-medium">Subscribed lists</h3>
      <SubscribedLists subscriptions={subscriptions} onRemove={unsubscribe} />
      <div className="flex flex-wrap gap-2">
        <BrowseListsDialog />
        <SubscribeDialog onSubscribe={subscribe} />
      </div>
    </section>
  );
}

function PublishListsField() {
  const { publishLists } = usePreferences();
  const { setPublishLists } = useCurationActions();
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor="publish-lists">Publish my lists</FieldLabel>
        <FieldDescription>
          Share your trusted and muted authors so others can subscribe. Signed
          with your key.
        </FieldDescription>
      </FieldContent>
      <Switch
        id="publish-lists"
        checked={publishLists}
        onCheckedChange={setPublishLists}
      />
    </Field>
  );
}

function LinkHosts() {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-medium">Allowed source hosts</h3>
      <p className="text-sm text-muted-foreground">
        Built into Portly: reports linking anywhere else are dropped.
      </p>
      <div className="flex flex-wrap gap-1.5">
        {LINK_HOSTS.map((host) => (
          <Badge key={host} variant="secondary" className="font-mono">
            {host}
          </Badge>
        ))}
      </div>
    </section>
  );
}

export function CurationSettings() {
  const { trusted, muted } = usePreferences();
  const { setAuthorStanding } = useCurationActions();
  const clear = (pubkey: string) => setAuthorStanding(pubkey, "neutral");
  return (
    <SettingsSection
      title="Curation"
      description="Decide whose reports set a port's status and whose you never see. Nobody else's choices apply unless you subscribe to them."
    >
      <AuthorList
        label="Trusted authors"
        pubkeys={trusted}
        emptyHint="Trust authors from the menu on a port's Reports tab."
        onRemove={clear}
      />
      <AuthorList
        label="Muted authors"
        pubkeys={muted}
        emptyHint="Muted authors' reports are hidden everywhere."
        onRemove={clear}
      />
      <Separator />
      <Subscriptions />
      <PublishListsField />
      <Separator />
      <LinkHosts />
    </SettingsSection>
  );
}
