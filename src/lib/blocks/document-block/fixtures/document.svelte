<script lang="ts">
  import { DocumentBlock } from "../index";
</script>

<DocumentBlock.Root>
  <DocumentBlock.Header breadcrumb={["Atlas workspace", "Launch"]} title="Atlas 2.0 launch brief" status="In review" statusTone="info" author="Maya Okafor" meta="Updated 12 min ago" />
  <DocumentBlock.Section index="01" title="Overview">
    <DocumentBlock.Paragraph>Atlas 2.0 is a ground-up rebuild.</DocumentBlock.Paragraph>
  </DocumentBlock.Section>
  <DocumentBlock.Callout title="Decision needed" due="Due Fri">The public beta is holding at six weeks.</DocumentBlock.Callout>
  <DocumentBlock.Stats items={[{ label: "Activation", value: "68%", delta: "+14 pts", note: "vs 54% baseline" }]} />
  <DocumentBlock.Checklist items={[{ id: "a", label: "Migrate docs", done: true, owner: "MB" }, { id: "b", label: "Sign off pricing", done: false, owner: "EM" }]} />
  <DocumentBlock.Table rows={[{ id: "f", milestone: "Feature freeze", date: "Nov 21", owner: "Marcus Bell", status: { label: "Done", tone: "success" } }]} />
  <DocumentBlock.Quote cite="Nadia Okafor, GM at Meridian">If the command layer is as fast as the prototype, we will move.</DocumentBlock.Quote>
  <DocumentBlock.Footer left="3 open threads" right="Last edit by Maya Okafor" />
</DocumentBlock.Root>
