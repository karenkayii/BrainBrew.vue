<template>
  <div>
    <button class="btn btn-primary mb-3" data-bs-toggle="modal" data-bs-target="#addBrewModal">
      Add Custom Brew
    </button>

    <div class="modal fade" id="addBrewModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content p-3">
          <h5>Add Custom Brew</h5>
          <form @submit.prevent="submitForm">
            <div class="mb-2">
              <label class="form-label">Type</label>
              <select v-model="form.type" class="form-select" required>
                <option value="" disabled>Select type</option>
                <option value="quote">Quote</option>
                <option value="fact">Fact</option>
                <option value="trivia">Trivia</option>
              </select>
            </div>

            <div class="mb-2">
              <label class="form-label">Content</label>
              <textarea v-model="form.content" class="form-control" rows="3" required></textarea>
            </div>

            <div class="mb-2" v-if="form.type === 'quote'">
              <label class="form-label">Author (optional)</label>
              <input v-model="form.author" class="form-control" />
            </div>

            <div class="d-flex justify-content-between">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" class="btn btn-success">Add to Brew</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
const emit = defineEmits(['addCustom'])

const form = reactive({
  type: '',
  content: '',
  author: ''
})

function submitForm() {
  const newItem = {
    id: Date.now(),
    type: form.type,
    content: form.content,
  }
  if (form.author) newItem.author = form.author
  emit('addCustom', newItem)

  // reset form
  form.type = ''
  form.content = ''
  form.author = ''

  // close modal programmatically (Bootstrap 5)
  const modalEl = document.getElementById('addBrewModal')
  const modal = bootstrap.Modal.getInstance(modalEl)
  if (modal) modal.hide()
}
</script>
