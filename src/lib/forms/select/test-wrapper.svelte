<!--
  @component

  Test fixture for `select.test.ts`: renders the live Select in the arrangement named by
  `testCase`.
-->
<script lang="ts">
  import { Select } from "./index";

  type Fruit = { id: number; name: string };

  let {
    testCase,
    value,
    name,
    placeholder,
    multiple,
    disabled,
    required,
    onValueChange
  }: {
    testCase:
      | "basic"
      | "with-value"
      | "with-name"
      | "multiple"
      | "multiple-objects"
      | "multiple-with-name"
      | "disabled"
      | "with-placeholder"
      | "with-callback"
      | "with-disabled-item"
      | "with-groups";
    value?: string | string[] | Fruit[];
    name?: string;
    placeholder?: string;
    multiple?: boolean;
    disabled?: boolean;
    required?: boolean;
    onValueChange?: (value: unknown) => void;
  } = $props();

  // Multiple selection needs an array to accumulate into.
  // The initial value is all that is wanted; the select owns it afterwards.
  const initial = () => value ?? (multiple ? [] : undefined);
  let current = $state(initial());
</script>

<Select.Root
  bind:value={current}
  {name}
  {placeholder}
  {multiple}
  {disabled}
  {required}
  {onValueChange}>
  <Select.Trigger />
  <Select.Content>
    {#if testCase === "multiple-objects"}
      <Select.Item value={{ id: 1, name: "apple" }} label="apple" />
    {:else if testCase === "with-disabled-item"}
      <Select.Item value="apple" label="apple" />
      <Select.Item value="disabled" label="disabled" disabled />
    {:else if testCase === "with-groups"}
      <Select.Group label="Fruits">
        <Select.Item value="apple" label="apple" />
      </Select.Group>
    {:else}
      <Select.Item value="apple" label="apple" />
      <Select.Item value="banana" label="banana" />
      <Select.Item value="orange" label="orange" />
    {/if}
  </Select.Content>
</Select.Root>
