<script setup lang="ts">
  import { safeT } from '@/i18n/safet'
  import { ref } from 'vue'

  const props = defineProps<{
    title?: string
    type?: string
    accept?: string
    readonly?: boolean
    required?: boolean
    helpText?: string
    style?: string
  }>()
  const model = defineModel<
    string | boolean | number | File | { file: File; preview: string } | null
  >()

  const handleFileChange = async (event: Event) => {
    if (!event) return
    const input = event?.target as HTMLInputElement
    if (input.files && input.files[0]) {
      const file = input.files[0]
      const toBase64 = (file: File): Promise<string> =>
        new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result as string)
          reader.onerror = error => reject(error)
          reader.readAsDataURL(file)
        })

      try {
        const base64 = await toBase64(file)
        model.value = {
          file,
          preview: base64,
        }
      } catch (error) {
        console.error('Error converting file to Base64:', error)
      }
    }
  }
  const passwordInput = ref<HTMLInputElement | null>(null)
  const showPassword = ref(false)

  const togglePasswordVisibility = () => {
    if (passwordInput.value) {
      passwordInput.value.type = showPassword.value ? 'password' : 'text'
      showPassword.value = !showPassword.value
    }
  }
</script>

<template>
  <template v-if="props.type === 'image'">
    <div class="input" :style="`${props.style || ''} ;`">
      <label v-if="props.title">{{ safeT(props.title) }}</label>
      <div class="inputImage">
        <article class="material-icons-round label">photo_camera</article>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          :required="props.required"
          @change="handleFileChange($event)"
        />
      </div>
    </div>
  </template>
  <template v-else-if="props.type === 'sound'">
    <input
      type="file"
      accept="audio/*"
      capture="user"
      :required="props.required"
      @change="handleFileChange($event)"
    />
  </template>
  <div v-else-if="props.type === 'checkbox'" class="input-check" :style="`${props.style || ''} ;`">
    <div class="check">
      <input v-model="model" :type="props.type" />
      <label v-if="props.title">{{ safeT(props.title) }}</label>
    </div>
    <p v-if="props.helpText">{{ props.helpText }}</p>
  </div>
  <div v-else-if="props.type === 'password'" class="input" :style="`${props.style || ''} ;`">
    <label v-if="props.title">{{ safeT(props.title) }}</label>
    <div class="inputPassword">
      <input v-model="model" :type="props.type" ref="passwordInput" />
      <article v-if="showPassword" class="material-icons-round" @click="togglePasswordVisibility">
        visibility
      </article>
      <article v-else class="material-icons-round" @click="togglePasswordVisibility">
        visibility_off
      </article>
    </div>
    <p v-if="props.helpText">{{ props.helpText }}</p>
  </div>
  <div v-else class="input" :style="`${props.style || ''} ;`">
    <label v-if="props.title">{{ safeT(props.title) }}</label>
    <input
      v-if="props.type === 'file'"
      :type="props.type"
      :accept="props.accept"
      @change="handleFileChange"
      :readonly="props.readonly"
    />

    <input v-else v-model="model" :type="props.type || 'text'" :readonly="props.readonly" />
    <p v-if="props.helpText">{{ props.helpText }}</p>
  </div>
</template>

<style>
  .inputPassword {
    display: flex;
    justify-content: center;
    align-items: center;
    height: fit-content;
    gap: 5px;
    border-bottom: 2px var(--mainColor) solid;
    padding: 0px 5px !important;

    width: 100%;
    padding: 0.5rem 1rem;
    border: 1px solid #d1d5db;
    border-radius: var(--br1);
    background-color: #fff;
    color: var(--mainColor);
    cursor: pointer;
  }
  .input,
  .input-check {
    direction: rtl;
    width: 100% !important;
    max-width: 300px;
    height: fit-content;
    display: flex;
    flex-direction: column;
    justify-content: start;
    align-items: start;
    margin: auto !important;
    color: var(--mainColor);
  }

  .input {
    gap: 2px;
  }

  .check {
    direction: rtl;
    width: 100%;
    display: flex;
    flex-direction: row;
    justify-content: start;
    align-items: center;
    gap: 10px;
    margin: 0px 2.5% !important;
    background-color: var(--bgColor);
    margin: 10px 0px !important;
    padding: 7px 5px !important;
    border-radius: var(--br1);
  }

  .inputPassword input {
    border: none !important;
    outline: none;
  }
  .input input,
  .inputImage input {
    width: 100%;
    padding: 0.5rem 1rem;
    border: 1px solid #d1d5db;
    border-radius: var(--br1);
    background-color: #fff;
    color: #374151;
    cursor: pointer;
  }

  p {
    font-size: 14px;
  }

  .inputImage {
    background: linear-gradient(90deg, var(--therDarkColor), var(--mainColor));

    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding-right: 7px !important;
    color: var(--scColor);
    width: 100% !important;
    margin: 10px 0px !important;
  }

  .inputImage input {
    width: calc(100% - 30px) !important;
    margin-top: 0px !important;
  }
  .input-check input {
    accent-color: var(--mainColor);
    width: 25px;
    height: 25px;
    cursor: pointer;
    border-radius: var(--br1);
    background-color: var(--bgColor);
    padding: 5px !important;
    border: 0px !important;
  }

  .inputImage input::file-selector-button {
    width: 100% !important;
    color: transparent;
    border: none !important;
    background-color: transparent;
  }

  .inputImage input::before {
    position: absolute;
    pointer-events: none;
    top: 100px !important;
  }

  .inputImage input::after {
    position: absolute;
    pointer-events: none;
    content: '' !important;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' %3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm4-11h-3V6h-2v3H8v2h3v3h2v-3h3v-2z'/%3E%3C/svg%3E");
  }
</style>
