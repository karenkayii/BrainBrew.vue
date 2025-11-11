<template>
  <div class="col-md-4 mb-4">
    <div class="card shadow-sm h-100 d-flex flex-column justify-content-between">
      <div class="card-body">
        <h5 class="card-title text-capitalize">{{ item.type }}</h5>
        <p class="card-text">{{ item.content }}</p>
        <small v-if="item.author">— {{ item.author }}</small>
        <small
          v-if="item.extra"
          class="d-block mt-2 text-muted"
        >{{ item.extra }}</small>
      </div>

      <div class="card-footer bg-transparent border-0 mt-auto text-end">
        <!-- 🗑 Remove Button (with confirmation) -->
        <button
          v-if="isFavorite"
          class="btn btn-outline-danger btn-sm"
          @click="confirmRemove"
        >
          <i class="bi bi-trash"></i> Remove
        </button>

        <!-- ➕ Add Button -->
        <button
          v-else
          class="btn btn-success btn-sm"
          @click="$emit('addToBrew', item)"
        >
          <i class="bi bi-plus-circle"></i> Add to Brew
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineEmits, defineProps } from 'vue'

const props = defineProps({
  item: Object,
  isFavorite: Boolean
})

const emit = defineEmits(['addToBrew', 'removeFromBrew'])

// ✅ Confirmation before removal
function confirmRemove() {
  if (confirm(`Are you sure you want to remove this brew?\n\n"${props.item.content}"`)) {
    emit('removeFromBrew', props.item)
  }
}
</script>

<style scoped>
.card {
  background-color: var(--brew-card);
  border: none;
  border-radius: 16px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(78, 52, 46, 0.2);
}

.card-footer {
  text-align: right;
}
</style>

