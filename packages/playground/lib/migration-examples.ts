export const tanstackVue = `<script setup lang="ts">
import { useVirtualizer } from '@tanstack/vue-virtual';
import { ref } from 'vue';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: 'Item ' + i }));
const parentRef = ref<HTMLElement | null>(null);
const rowVirtualizer = useVirtualizer({
  count: items.length,
  getScrollElement: () => parentRef.value,
  estimateSize: () => 48,
  overscan: 5,
});
<\/script>

<template>
  <div ref="parentRef" style="height: 24rem; overflow: auto">
    <div :style="{ height: \`\${ rowVirtualizer.getTotalSize() }px\`, position: 'relative' }">
      <div
        v-for="row in rowVirtualizer.getVirtualItems()"
        :key="row.key"
        :style="{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: \`\${ row.size }px\`,
          transform: \`translateY(\${ row.start }px)\`,
        }"
      >
        {{ row.index }}: {{ items[row.index]?.label }}
      </div>
    </div>
  </div>
</template>`;

export const oursVue = `<script setup lang="ts">
import { VirtualScroll } from '@pdanpdan/virtual-scroll-vue';
import '@pdanpdan/virtual-scroll-vue/style.css';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: 'Item ' + i }));
<\/script>

<template>
  <VirtualScroll :items="items" :item-size="48" style="block-size: 24rem">
    <template #item="{ item, index }">
      <div :style="{ height: '48px' }">{{ index }}: {{ item?.label }}</div>
    </template>
  </VirtualScroll>
</template>`;

export const tanstackReact = `import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';

export function Demo({ items }: { items: { id: number; label: string }[] }) {
  const parentRef = useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
    overscan: 5,
  });

  return (
    <div ref={parentRef} style={{ blockSize: 384, overflow: 'auto' }}>
      <div style={{ position: 'relative', blockSize: \`\${ rowVirtualizer.getTotalSize() }px\` }}>
        {rowVirtualizer.getVirtualItems().map((row) => (
          <div
            key={row.key}
            style={{
              position: 'absolute',
              insetInlineStart: 0,
              insetBlockStart: 0,
              inlineSize: '100%',
              blockSize: \`\${ row.size }px\`,
              transform: \`translateY(\${ row.start }px)\`,
            }}
          >
            {row.index}: {items[row.index]?.label}
          </div>
        ))}
      </div>
    </div>
  );
}`;

export const oursReact = `import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';

export function Demo({ items }: { items: { id: number; label: string }[] }) {
  return (
    <VirtualScroll
      items={items}
      itemSize={48}
      style={{ blockSize: 384 }}
      renderItem={(item, slot) => (
        <div style={{ blockSize: 48 }}>{slot.index}: {item?.label}</div>
      )}
    />
  );
}`;

export const before = `<script setup>
import { RecycleScroller } from 'vue-virtual-scroller';
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: 'Item ' + i }));
<\/script>

<template>
  <RecycleScroller
    style="height: 24rem"
    :items="items"
    :item-size="48"
    key-field="id"
  >
    <template #default="{ item, index }">
      <div class="row" style="height: 48px">{{ index }}: {{ item.label }}</div>
    </template>
  </RecycleScroller>
</template>`;

export const after = `<script setup>
import { VirtualScroll } from '@pdanpdan/virtual-scroll-vue';
import '@pdanpdan/virtual-scroll-vue/style.css';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: 'Item ' + i }));
<\/script>

<template>
  <VirtualScroll :items="items" :item-size="48" style="block-size: 24rem">
    <template #item="{ item, index }">
      <div class="row" style="height: 48px">{{ index }}: {{ item?.label }}</div>
    </template>
  </VirtualScroll>
</template>`;

export const dynamicBefore = `<script setup lang="ts">
import { DynamicScroller, DynamicScrollerItem } from 'vue-virtual-scroller';
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, body: 'Item ' + i }));
<\/script>

<template>
  <DynamicScroller
    style="height: 24rem"
    :items="items"
    :min-item-size="60"
    key-field="id"
  >
    <template #default="{ item, index, active }">
      <DynamicScrollerItem :item="item" :active="active" :size-dependencies="[item.body]">
        <div class="row">{{ item.body }}</div>
      </DynamicScrollerItem>
    </template>
  </DynamicScroller>
</template>`;

export const dynamicAfter = `<script setup lang="ts">
import { VirtualScroll } from '@pdanpdan/virtual-scroll-vue';
import '@pdanpdan/virtual-scroll-vue/style.css';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, body: 'Item ' + i }));
<\/script>

<template>
  <!-- Omit item-size: rows are measured automatically with ResizeObserver -->
  <VirtualScroll :items="items" :default-item-size="60" style="block-size: 24rem">
    <template #item="{ item }">
      <div class="row">{{ item?.body }}</div>
    </template>
  </VirtualScroll>
</template>`;

export const beforeFixed = `import { FixedSizeList } from 'react-window';

export function Demo({ items }: { items: { id: number; label: string }[] }) {
  return (
    <FixedSizeList
      height={400}
      width="100%"
      itemCount={items.length}
      itemSize={48}
      itemData={items}
    >
      {({ index, style, data }) => (
        <div style={style}>{index}: {data[index].label}</div>
      )}
    </FixedSizeList>
  );
}`;

export const afterFixed = `import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';

export function Demo({ items }: { items: { id: number; label: string }[] }) {
  return (
    <VirtualScroll
      items={items}
      itemSize={48}
      style={{ blockSize: 400 }}
      renderItem={(item, slot) => (
        <div style={{ blockSize: 48 }}>{slot.index}: {item?.label}</div>
      )}
    />
  );
}`;

export const beforeVariable = `import { VariableSizeList } from 'react-window';

export function Demo({ items }: { items: { id: number; label: string }[] }) {
  const getItemSize = (index: number) => (index % 2 === 0 ? 48 : 96);

  return (
    <VariableSizeList
      height={400}
      width="100%"
      itemCount={items.length}
      itemSize={getItemSize}
      itemData={items}
    >
      {({ index, style, data }) => (
        <div style={style}>{index}: {data[index].label}</div>
      )}
    </VariableSizeList>
  );
}`;

export const afterVariable = `import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';

export function Demo({ items }: { items: { id: number; label: string }[] }) {
  return (
    <VirtualScroll
      items={items}
      itemSize={(_, index) => (index % 2 === 0 ? 48 : 96)}
      style={{ blockSize: 400 }}
      renderItem={(item, slot) => (
        <div style={{ blockSize: slot.index % 2 === 0 ? 48 : 96 }}>
          {slot.index}: {item?.label}
        </div>
      )}
    />
  );
}`;
