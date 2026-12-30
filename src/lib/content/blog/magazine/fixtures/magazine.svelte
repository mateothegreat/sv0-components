<script lang="ts">
  import { BlogMagazine } from "../index";
</script>

<BlogMagazine.Root>
  <BlogMagazine.Header>
    <h2 class="text-3xl font-bold tracking-tight">The journal</h2>
    <a href="/blog" class="font-mono text-sm text-muted-foreground">all issues →</a>
  </BlogMagazine.Header>
  <BlogMagazine.Row>
    <BlogMagazine.Image caption="fig. 01 — cold starts, before/after" />
    <BlogMagazine.Callout>
      <p class="font-mono text-xs text-muted-foreground">Engineering · 2026-06-28 · 14 min</p>
      <h3 class="text-3xl font-bold tracking-tight">How we cut cold starts by 92%</h3>
      <p class="text-muted-foreground">The runtime rewrite took eight months.</p>
    </BlogMagazine.Callout>
  </BlogMagazine.Row>
  <BlogMagazine.Footer>
    <BlogMagazine.Card title="Preview deployments now boot in under a second" footer="2026-06-21">Product · 6 min</BlogMagazine.Card>
    <BlogMagazine.Card title="Why our on-call rotation is 4 hours, not 24" footer="2026-06-14">Culture · 8 min</BlogMagazine.Card>
    <BlogMagazine.Card title="Postgres branching: copy-on-write in production" footer="2026-06-07">Engineering · 11 min</BlogMagazine.Card>
  </BlogMagazine.Footer>
</BlogMagazine.Root>
