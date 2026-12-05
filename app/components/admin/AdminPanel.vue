<template>
  <section class="admin-panel">
    <header v-if="$slots.header" class="admin-panel__header">
      <slot name="header" />
    </header>
    <div class="admin-panel__body">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="admin-panel__footer">
      <slot name="footer" />
    </footer>
  </section>
</template>
