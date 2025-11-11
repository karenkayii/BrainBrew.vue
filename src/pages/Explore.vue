<template>
  <div class="explore-page">
    <div class="explore-container">
      <h2 class="page-title">☕ Explore Something New</h2>

      <div class="selector">
        <select v-model="selectedType" class="brew-select">
          <option value="quote">Quote</option>
          <option value="fact">Fact</option>
          <option value="trivia">Trivia</option>
          <option value="all">All</option>
        </select>
        <button class="btn fetch" @click="fetchBrew">Fetch Brew</button>
      </div>

      <div v-if="loading" class="loading">Fetching your next brew...</div>

      <div v-if="brew" class="brew-card">
        <h3 class="brew-type">{{ brew.type }}</h3>
        <p class="brew-content">{{ brew.content }}</p>
        <p v-if="brew.extra" class="brew-extra">{{ brew.extra }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// local data for offline mode ☕
const quotes = [
  { content: 'Start your day with a positive mindset.', author: 'BrainBrew Bot' },
  { content: 'Every moment is a fresh beginning.', author: 'T.S. Eliot' },
  { content: 'Small steps every day lead to big results.', author: 'BrainBrew Bot' },
  { content: 'Brew ideas slowly, let them steep in patience.', author: 'BrainBrew Bot' }
]

const facts = [
  { content: 'Coffee beans are technically seeds from a coffee cherry.' },
  { content: 'Bees can recognize human faces.' },
  { content: 'Bananas are berries, but strawberries aren’t.' },
  { content: 'Your brain uses about 20% of your total body oxygen and calories.' }
]

const trivia = [
  { content: 'What is the most popular drink in the world after water?', extra: 'Answer: Tea' },
  { content: 'Which planet has the most moons?', extra: 'Answer: Saturn' },
  { content: 'How many colors are in a rainbow?', extra: 'Answer: Seven' },
  { content: 'Which metal is liquid at room temperature?', extra: 'Answer: Mercury' }
]

const selectedType = ref('quote')
const loading = ref(false)
const brew = ref(null)

// 🍵 Offline random generator
function fetchBrew() {
  loading.value = true
  brew.value = null

  setTimeout(() => {
    let picked
    const random = arr => arr[Math.floor(Math.random() * arr.length)]

    if (selectedType.value === 'quote') {
      const q = random(quotes)
      picked = { type: 'Quote', content: q.content, extra: `— ${q.author}` }
    } else if (selectedType.value === 'fact') {
      const f = random(facts)
      picked = { type: 'Fact', content: f.content }
    } else if (selectedType.value === 'trivia') {
      const t = random(trivia)
      picked = { type: 'Trivia', content: t.content, extra: t.extra }
    } else {
      const all = [...quotes, ...facts, ...trivia]
      const r = random(all)
      picked = { type: 'Brew Mix', content: r.content, extra: r.extra || '' }
    }

    brew.value = picked
    loading.value = false
  }, 800)
}
</script>

<style scoped>
.explore-page {
  background: linear-gradient(180deg, #f7f3ee 0%, #f2e7dc 100%);
  min-height: 100vh;
  padding-top: 100px;
  padding-bottom: 80px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.explore-container {
  width: 90%;
  max-width: 700px;
  text-align: center;
}

.page-title {
  font-family: 'Playfair Display', serif;
  font-size: 2.5rem;
  color: #4e342e;
  margin-bottom: 40px;
}

/* dropdown + button */
.selector {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-bottom: 35px;
  flex-wrap: wrap;
}

.brew-select {
  padding: 10px 15px;
  border-radius: 8px;
  border: 2px solid #4e342e;
  background: #fffaf5;
  color: #4e342e;
  font-family: 'Poppins', sans-serif;
  font-size: 1rem;
}

.btn {
  border: none;
  border-radius: 8px;
  padding: 10px 18px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.25s ease;
}

.btn.fetch {
  background-color: #4e342e;
  color: #fffaf5;
}

.btn.fetch:hover {
  background-color: #3e2723;
}

/* card */
.brew-card {
  background: #fffaf5;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 6px 16px rgba(78, 52, 46, 0.15);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.brew-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(78, 52, 46, 0.25);
}

.brew-type {
  font-size: 1.3rem;
  font-weight: 600;
  color: #4e342e;
  margin-bottom: 10px;
}

.brew-content {
  font-size: 1rem;
  color: #5d4037;
  line-height: 1.6;
}

.brew-extra {
  margin-top: 10px;
  font-size: 0.9rem;
  color: #8d6e63;
  font-style: italic;
}

.loading {
  font-size: 1rem;
  color: #6d4c41;
  margin-top: 20px;
  font-style: italic;
}
</style>
