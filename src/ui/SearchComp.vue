<script setup lang="ts">
  const model = defineModel<string | number>()
</script>

<template>
  <div class="input">
    <article class="material-icons-round">search</article>
    <input v-model="model" type="text" />
  </div>
</template>

<style scoped>
  .input {
    direction: rtl;
    width: 95%;
    height: fit-content;
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    gap: 0px;
    margin-top: 5px !important;
  }
  .input article {
    background: linear-gradient(90deg, var(--therDarkColor), var(--mainColor));

    color: var(--scColor);
    padding: 8px !important;
    height: 100%;
    font-weight: bold;
    border-radius: 0px var(--br1) var(--br1) 0px;
  }
  .input input {
    width: 80%;
    background-color: var(--therColor);
    color: var(--scColor);
    border: none;
    height: 35px;
    outline: none;
    border-radius: var(--br1) 0px 0px var(--br1);
    padding: 0px 5px !important;
  }
</style>
