<script lang="ts" setup>
  const show = defineModel<boolean>({ default: true })
</script>

<template>
  <!-- <Teleport to="body"> -->
  <div class="Options" :style="`left:${show ? '0' : '-1000%'} !important ;`">
    <div class="contenet">
      <slot />
    </div>
  </div>
  <!-- </Teleport> -->
</template>

<style scoped>
  .Options {
    position: fixed;
    top: 50%;
    left: 0;
    transform: translate(0, -50%);
    width: fit-content;
    height: 40vh;
    display: flex;
    flex-direction: column;
    z-index: var(--l1);
    border-radius: 0px var(--br1) var(--br1) 0px;
  }

  .contenet {
    height: 90%;
    width: 100%;
    margin: auto !important;
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
  }
</style>
