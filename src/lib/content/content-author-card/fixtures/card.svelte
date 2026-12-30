<script lang="ts">
  import { ContentAuthorCard } from "../index";

  let {
    following = false,
    onToggle
  }: { following?: boolean; onToggle?: (following: boolean) => void } = $props();

  // svelte-ignore state_referenced_locally
  let state = $state(following);
</script>

<ContentAuthorCard.Root>
  <ContentAuthorCard.Avatar initials="LV" />
  <ContentAuthorCard.Details>
    <ContentAuthorCard.Name name="Lina Voss" />
    <ContentAuthorCard.Bio>Principal engineer on the platform team. Writes about browser performance.</ContentAuthorCard.Bio>
    <ContentAuthorCard.Links>
      <ContentAuthorCard.Link href="/feed.xml" icon="rss">RSS</ContentAuthorCard.Link>
      <ContentAuthorCard.Link href="mailto:lina@example.com" icon="mail">Email</ContentAuthorCard.Link>
    </ContentAuthorCard.Links>
  </ContentAuthorCard.Details>
  <ContentAuthorCard.Action bind:following={state} {onToggle} />
</ContentAuthorCard.Root>
<output data-testid="following">{state ? "yes" : "no"}</output>
