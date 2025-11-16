<template>
  <div class="container py-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2>My BrainBrew <span class="text-muted">({{ brews.length }})</span></h2>
      <div class="d-flex gap-2">
        <button class="btn btn-primary me-2" @click="openAddForm">
          <span class="btn-icon">+</span>
          Add Custom Brew
        </button>
        <button 
          class="btn btn-outline-danger" 
          @click="clearAll" 
          :disabled="brews.length === 0"
        >
          <span class="btn-icon"></span>
          Clear All
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-3 text-muted">Loading your BrainBrew...</p>
    </div>

    <div v-else>
      <div v-if="brews.length === 0" class="text-center py-5">
        <div class="empty-state">
          <div class="empty-state-icon">☕</div>
          <h3>Your Brew is Empty</h3>
          <p class="text-muted">You haven't added any brews yet. Click the button above to get started!</p>
          <button class="btn btn-primary mt-3" @click="openAddForm">
            <span class="btn-icon">+</span>
            Add Your First Brew
          </button>
        </div>
      </div>

      <div class="row">
        <div
          v-for="item in brews"
          :key="item.id"
          class="col-md-4"
        >
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">{{ item.type }}</h5>
              <p class="card-text">{{ item.content }}</p>
            </div>

            <div class="d-flex justify-content-end gap-2">
              <button
                v-if="item.isCustom"
                class="btn btn-warning btn-sm"
                @click="editBrew(item)"
              >
                <span class="btn-icon"></span>
                Edit
              </button>
              <button
                class="btn btn-outline-danger btn-sm"
                @click="confirmRemove(item.id)"
              >
                <span class="btn-icon"></span>
                Remove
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
/* Main Container */
.container {
  padding: 2rem 1.5rem;
  max-width: 1400px;
  margin: 0 auto;
}

/* Header Section */
.d-flex.justify-content-between {
  margin-bottom: 2.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid rgba(111, 78, 55, 0.1);
  align-items: flex-end;
}

h2 {
  font-size: 2rem;
  color: var(--primary-color);
  margin: 0;
  font-weight: 700;
  letter-spacing: -0.5px;
}

/* Buttons */
.btn {
  padding: 0.6rem 1.2rem;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary {
  background-color: var(--primary-color);
  border: none;
}

.btn-primary:hover {
  background-color: var(--secondary-color);
  transform: translateY(-1px);
}

.btn-danger {
  background-color: #dc3545;
  border: none;
}

.btn-danger:hover {
  background-color: #c82333;
  transform: translateY(-1px);
}

.btn-sm {
  padding: 0.35rem 0.75rem;
  font-size: 0.875rem;
}

.btn-warning {
  background-color: #ffc107;
  color: #212529;
  border: none;
}

/* Cards Layout */
.row {
  margin: 0 -0.75rem;
}

.col-md-4 {
  padding: 0 0.75rem;
  margin-bottom: 1.5rem;
}

.card {
  border: none;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s, box-shadow 0.2s;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: white;
  overflow: hidden;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.card-body {
  flex: 1;
  padding: 1.5rem;
}

.card-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--primary-color);
  margin-bottom: 0.75rem;
  text-transform: capitalize;
}

.card-text {
  color: var(--text-color);
  line-height: 1.6;
  margin-bottom: 1.25rem;
}

/* Empty State */
.text-center.py-5 {
  padding: 4rem 1rem;
  background: rgba(255, 248, 240, 0.5);
  border-radius: 12px;
  color: var(--text-light);
  font-size: 1.1rem;
}

/* Action Buttons */
.d-flex.gap-2 {
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  justify-content: flex-end;
}

/* Modal Styles */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1050;
  padding: 1rem;
}

.modal-card {
  background: #fffaf5;
  padding: 2rem;
  border-radius: 16px;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(111, 78, 55, 0.1);
}

.form-group {
  margin-bottom: 1.5rem;
}

label {
  font-weight: 600;
  color: var(--primary-color);
  display: block;
  margin-bottom: 0.5rem;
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
