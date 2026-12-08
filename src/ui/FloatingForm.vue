<script lang="ts" setup>
  import { ref } from 'vue'

  interface FormField {
    name: string
    label: string
    type: string
    options?: Array<{ id_v: number; name_v: string }>
    value?: string
  }

  const props = defineProps({
    title: {
      type: String,
      required: true,
    },
    fields: {
      type: Array as () => FormField[],
      required: true,
    },
    onSubmit: {
      type: Function,
      required: true,
    },
    onClose: {
      type: Function,
      required: true,
    },
  })

  const formData = ref<Record<string, any>>({})

  props.fields.forEach(field => {
    formData.value[field.name] = field.value || ''
  })

  const submitForm = () => {
    props.onSubmit(formData.value)
  }
</script>

<template>
  <Teleport to="body">
    <div
      class="floating-form-overlay"
      @click="
        () => {
          onClose()
        }
      "
    >
      <div class="floating-form-container">
        <div class="form-header">
          <h3>{{ title }}</h3>
          <!-- <button @click="onClose" class="close-btn">&times;</button> -->
        </div>

        <form @submit.prevent="submitForm" class="form-content">
          <div v-for="field in fields" :key="field.name" class="form-group">
            <label>{{ field.label }}</label>

            <select
              v-if="field.type === 'select' && field.options"
              v-model="formData[field.name]"
              class="form-select"
            >
              <option v-for="option in field.options" :key="option.id_v" :value="option.name_v">
                {{ option.name_v }}
              </option>
            </select>

            <input v-else v-model="formData[field.name]" :type="field.type" class="form-input" />
          </div>

          <div class="form-actions">
            <button type="submit" class="submit-btn">حفظ التغييرات</button>
            <!-- <button type="button" @click="onClose" class="cancel-btn">إلغاء</button> -->
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
  .floating-form-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
    backdrop-filter: blur(5px);
  }

  .floating-form-container {
    background-color: white;
    border-radius: var(--br2);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
    width: 90%;
    max-width: 500px;
    max-height: 90vh;
    overflow-y: auto;
    animation: slideIn 0.3s ease-out;
  }

  .form-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    border-bottom: 1px solid #eee;
  }

  .form-header h3 {
    margin: 0;
    color: #2c3e50;
    font-size: 1.4rem;
  }

  .form-content {
    padding: 20px;
  }

  .form-group {
    margin-bottom: 20px;
  }

  .form-group label {
    display: block;
    margin-bottom: 8px;
    font-weight: 500;
    color: #34495e;
  }

  .form-select,
  .form-input {
    width: 100%;
    padding: 12px 15px;
    border: 1px solid #ddd;
    border-radius: var(--br1);
    font-size: 1rem;
    transition: border-color 0.3s;
  }

  .form-select:focus,
  .form-input:focus {
    border-color: #3498db;
    outline: none;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 30px;
  }

  .submit-btn {
    background-color: #2ecc71;
    color: white;
    border: none;
    padding: 12px 25px;
    border-radius: var(--br1);
    cursor: pointer;
    font-weight: 500;
    transition: background-color 0.3s;
  }

  .submit-btn:hover {
    background-color: #27ae60;
  }

  .cancel-btn {
    background-color: #e74c3c;
    color: white;
    border: none;
    padding: 12px 25px;
    border-radius: var(--br1);
    cursor: pointer;
    font-weight: 500;
    transition: background-color 0.3s;
  }

  .cancel-btn:hover {
    background-color: #c0392b;
  }

  @keyframes slideIn {
    from {
      transform: translateY(20px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }

  @media (max-width: 600px) {
    .floating-form-container {
      width: 95%;
    }

    .form-actions {
      flex-direction: column;
    }

    .submit-btn,
    .cancel-btn {
      width: 100%;
    }
  }
</style>
