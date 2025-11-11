<template>
  <div class="container py-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2>My BrainBrew ({{ brews.length }})</h2>
      <div>
        <button class="btn btn-primary me-2" @click="openAddForm">Add Custom Brew</button>
        <button class="btn btn-danger" @click="clearAll" :disabled="brews.length === 0">Clear All</button>
      </div>
    </div>

    <div v-if="loading" class="text-center py-5">Loading your BrainBrew...</div>

    <div v-else>
      <div v-if="brews.length === 0" class="text-center text-muted py-5">
        You haven’t brewed anything yet — add some inspiration!
      </div>

      <div class="row g-3">
        <div
          v-for="item in brews"
          :key="item.id"
          class="col-md-4"
        >
          <div class="card shadow-sm p-3 h-100 d-flex flex-column justify-content-between">
            <div>
              <h5 class="card-title text-capitalize">{{ item.type }}</h5>
              <p class="card-text">{{ item.content }}</p>
            </div>

            <div class="d-flex justify-content-end gap-2 mt-3">
              <button
                v-if="item.isCustom"
                class="btn btn-warning btn-sm"
                @click="editBrew(item)"
              >
                ✏️ Edit
              </button>
              <button
                class="btn btn-danger btn-sm"
                @click="confirmRemove(item.id)"
              >
                🗑 Remove
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ✏️ Add/Edit Modal -->
    <div v-if="showModal" class="modal-backdrop">
      <div class="modal-card">
        <h4>{{ editingBrew ? 'Edit Custom Brew' : 'Add Custom Brew' }}</h4>

        <div class="form-group">
          <label>Category:</label>
          <select v-model="form.type" class="form-select">
            <option disabled value="">Select category</option>
            <option>Quote</option>
            <option>Fact</option>
            <option>Trivia</option>
            <option>Custom</option>
          </select>
        </div>

        <div class="form-group">
          <label>Content:</label>
          <textarea v-model="form.content" class="form-control" rows="3"></textarea>
        </div>

        <div class="d-flex justify-content-end mt-3">
          <button class="btn btn-secondary me-2" @click="closeModal">Cancel</button>
          <button class="btn btn-success" @click="saveBrew">
            {{ editingBrew ? 'Save Changes' : 'Add Brew' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'

const brews = ref([])
const loading = ref(true)
const showModal = ref(false)
const editingBrew = ref(null)
const form = ref({ type: '', content: '' })

onMounted(() => {
  // Load existing brews
  const saved = localStorage.getItem('brainbrew')
  brews.value = saved ? JSON.parse(saved) : []
  loading.value = false

  // Restore form data if modal was open
  const savedForm = localStorage.getItem('brewForm')
  const modalOpen = localStorage.getItem('brewModalOpen')
  if (savedForm && modalOpen === 'true') {
    form.value = JSON.parse(savedForm)
    showModal.value = true
  }
})

// ✅ Watch form for changes and store it
watch(form, (newVal) => {
  localStorage.setItem('brewForm', JSON.stringify(newVal))
}, { deep: true })

// ✅ Watch modal visibility to remember open state
watch(showModal, (val) => {
  localStorage.setItem('brewModalOpen', val)
  if (!val) localStorage.removeItem('brewForm')
})

function openAddForm() {
  form.value = { type: '', content: '' }
  editingBrew.value = null
  showModal.value = true
}

function editBrew(item) {
  form.value = { ...item }
  editingBrew.value = item
  showModal.value = true
}

function saveBrew() {
  if (!form.value.type || !form.value.content) {
    alert('Please fill out both fields!')
    return
  }

  if (editingBrew.value) {
    const index = brews.value.findIndex(b => b.id === editingBrew.value.id)
    if (index !== -1) brews.value[index] = { ...form.value, id: editingBrew.value.id, isCustom: true }
  } else {
    brews.value.push({ id: Date.now(), ...form.value, isCustom: true })
  }

  localStorage.setItem('brainbrew', JSON.stringify(brews.value))
  showModal.value = false
  localStorage.removeItem('brewForm')
  localStorage.removeItem('brewModalOpen')
}

function confirmRemove(id) {
  if (confirm('Are you sure you want to remove this brew?')) {
    brews.value = brews.value.filter(b => b.id !== id)
    localStorage.setItem('brainbrew', JSON.stringify(brews.value))
  }
}

function clearAll() {
  if (confirm('Clear all brews?')) {
    brews.value = []
    localStorage.removeItem('brainbrew')
  }
}

function closeModal() {
  showModal.value = false
  localStorage.removeItem('brewForm')
  localStorage.removeItem('brewModalOpen')
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1050;
}

.modal-card {
  background: #fffaf5;
  padding: 25px;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.25);
}

.form-group {
  margin-bottom: 15px;
}

label {
  font-weight: 600;
  color: #4e342e;
}

select,
textarea {
  width: 100%;
  border-radius: 8px;
  border: 1px solid #ccc;
  padding: 8px;
  font-size: 1rem;
}

textarea {
  resize: none;
}

.card {
  background-color: #fff8f0;
  border: 1px solid #e0c097;
}

.btn-warning {
  background-color: #ffb74d;
  border: none;
}

.btn-warning:hover {
  background-color: #ffa726;
}

.btn-danger {
  background-color: #d32f2f;
  border: none;
}

.btn-danger:hover {
  background-color: #b71c1c;
}
</style>
