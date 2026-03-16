<script setup lang="ts">
import { ref, watch } from 'vue'

interface Props {
  modelValue: string
  pageCount: number
  disabled?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'apply'): void
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
})

const emit = defineEmits<Emits>()

const inputValue = ref(props.modelValue)

// Watch for external changes
watch(() => props.modelValue, (newValue) => {
  inputValue.value = newValue
})

// Update on change
const handleInput = (): void => {
  emit('update:modelValue', inputValue.value)
}

// Apply the range
const handleApply = (): void => {
  emit('apply')
}

// Clear the input
const handleClear = (): void => {
  inputValue.value = ''
  emit('update:modelValue', '')
}

// Quick selection buttons
const selectAll = (): void => {
  inputValue.value = `1-${props.pageCount}`
  emit('update:modelValue', inputValue.value)
}

const selectFirst = (): void => {
  inputValue.value = '1'
  emit('update:modelValue', inputValue.value)
}

const selectLast = (): void => {
  inputValue.value = `${props.pageCount}`
  emit('update:modelValue', inputValue.value)
}

// Validate input format
const isValidFormat = (value: string): boolean => {
  if (!value) return true
  const pattern = /^(\d+(-\d+)?)(,\s*\d+(-\d+)?)*$/
  return pattern.test(value)
}
</script>

<template>
  <div class="page-range-selector">
    <label class="page-range-selector__label">
      Select Pages
    </label>

    <div class="page-range-selector__input-group">
      <input
        v-model="inputValue"
        type="text"
        class="page-range-selector__input"
        :class="{
          'page-range-selector__input--invalid': !isValidFormat(inputValue)
        }"
        placeholder="e.g., 1-5, 8, 10-12"
        :disabled="disabled"
        @input="handleInput"
        @keyup.enter="handleApply"
      />

      <button
        class="page-range-selector__button page-range-selector__button--apply"
        :disabled="disabled || !isValidFormat(inputValue) || !inputValue"
        @click="handleApply"
      >
        Apply
      </button>

      <button
        v-if="inputValue"
        class="page-range-selector__button page-range-selector__button--clear"
        :disabled="disabled"
        @click="handleClear"
      >
        Clear
      </button>
    </div>

    <p class="page-range-selector__hint">
      Enter page numbers or ranges (e.g., 1-5, 8, 10-12)
    </p>

    <!-- Quick actions -->
    <div v-if="pageCount > 0" class="page-range-selector__quick">
      <span class="page-range-selector__quick-label">Quick:</span>
      <button
        class="page-range-selector__quick-button"
        :disabled="disabled"
        @click="selectAll"
      >
        All (1-{{ pageCount }})
      </button>
      <button
        class="page-range-selector__quick-button"
        :disabled="disabled"
        @click="selectFirst"
      >
        First
      </button>
      <button
        class="page-range-selector__quick-button"
        :disabled="disabled"
        @click="selectLast"
      >
        Last
      </button>
    </div>
  </div>
</template>

<style scoped>
.page-range-selector {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.page-range-selector__label {
  font-weight: 600;
  font-size: 0.875rem;
  color: #1e293b;
}

.page-range-selector__input-group {
  display: flex;
  gap: 0.5rem;
}

.page-range-selector__input {
  flex: 1;
  padding: 0.625rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  color: #1e293b;
  transition: all 0.2s ease;
}

.page-range-selector__input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.page-range-selector__input--invalid {
  border-color: #ef4444;
}

.page-range-selector__input:disabled {
  background-color: #f1f5f9;
  cursor: not-allowed;
}

.page-range-selector__button {
  padding: 0.625rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.page-range-selector__button--apply {
  background-color: #3b82f6;
  color: white;
  border: none;
}

.page-range-selector__button--apply:hover:not(:disabled) {
  background-color: #2563eb;
}

.page-range-selector__button--apply:disabled {
  background-color: #93c5fd;
  cursor: not-allowed;
}

.page-range-selector__button--clear {
  background-color: white;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.page-range-selector__button--clear:hover:not(:disabled) {
  background-color: #f1f5f9;
  color: #1e293b;
}

.page-range-selector__hint {
  margin: 0;
  font-size: 0.75rem;
  color: #64748b;
}

.page-range-selector__quick {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.page-range-selector__quick-label {
  font-size: 0.75rem;
  font-weight: 500;
  color: #64748b;
}

.page-range-selector__quick-button {
  padding: 0.375rem 0.75rem;
  background-color: white;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s ease;
}

.page-range-selector__quick-button:hover:not(:disabled) {
  background-color: #f1f5f9;
  border-color: #cbd5e1;
}

.page-range-selector__quick-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
