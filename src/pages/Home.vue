<template>
  <div class="container text-center py-4">
    <h2 class="mb-4">☕ Today’s Brew</h2>

    <div class="mb-4">
      <button class="btn btn-outline-dark me-2" @click="refreshBrew" :disabled="loading">
        {{ loading ? 'Brewing...' : 'Refresh Brew' }}
      </button>
      <button class="btn btn-brown" @click="addAllToBrew" :disabled="brewSet.length === 0">
        Add All to Brew
      </button>
    </div>

    <div class="row g-4 justify-content-center">
      <div v-for="item in brewSet" :key="item.type" class="col-md-4">
        <div class="card shadow-sm p-3 h-100 d-flex flex-column justify-content-between">
          <div>
            <h5 class="card-title">{{ item.type }}</h5>
            <p class="card-text">{{ item.content }}</p>
            <p v-if="item.meta" class="text-muted small">{{ item.meta }}</p>
          </div>

          <div class="mt-auto text-center">
            <button class="btn btn-brown mt-3 w-100" @click="addToMyBrew(item)">
              + Add to Brew
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="error" class="text-danger mt-3">
      ⚠️ Couldn’t load online brews — using local brew instead.
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const brewSet = ref([])
const loading = ref(false)
const error = ref(false)

// Local fallback data
const localQuotes = [
  "Stay curious — every day brings new flavors of knowledge.",
  "Sip slowly, think deeply.",
  "Your thoughts are the aroma of your mind — keep them rich.",
  "Progress is brewed one idea at a time."
]
const localFacts = [
  "Honey never spoils — archaeologists found 3000-year-old honey still edible.",
  "Octopuses have three hearts and blue blood.",
  "Hot water freezes faster than cold water — known as the Mpemba effect.",
  "Humans share 60% of their DNA with bananas!"
]
const localTrivia = [
  { content: "What is the rarest M&M color?", meta: "Category: Food — Difficulty: Easy" },
  { content: "Which planet is known as the Morning Star?", meta: "Category: Space — Difficulty: Easy" },
  { content: "What language has the most words?", meta: "Category: Language — Difficulty: Medium" },
  { content: "Who painted 'The Persistence of Memory'?", meta: "Category: Art — Difficulty: Medium" }
]

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

async function fetchOnlineBrew() {
  const [quote, fact, trivia] = await Promise.allSettled([
    fetch('https://api.quotable.io/random').then(r => r.json()),
    fetch('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en').then(r => r.json()),
    fetch('https://opentdb.com/api.php?amount=1&type=multiple').then(r => r.json())
  ])

  const triviaResult = trivia.value?.results?.[0]

  return [
    {
      type: 'Quote',
      content: quote.status === 'fulfilled' ? quote.value.content : pick(localQuotes),
      meta: quote.status === 'fulfilled' ? `— ${quote.value.author}` : ''
    },
    {
      type: 'Fact',
      content: fact.status === 'fulfilled' ? fact.value.text : pick(localFacts)
    },
    {
      type: 'Trivia',
      content: trivia.status === 'fulfilled'
        ? triviaResult.question
        : pick(localTrivia).content,
      meta: trivia.status === 'fulfilled'
        ? `Category: ${triviaResult.category} — Difficulty: ${triviaResult.difficulty}`
        : pick(localTrivia).meta
    }
  ]
}

async function refreshBrew() {
  loading.value = true
  error.value = false
  try {
    brewSet.value = await fetchOnlineBrew()
  } catch (err) {
    console.warn('Falling back to local data:', err)
    error.value = true
    brewSet.value = [
      { type: 'Quote', content: pick(localQuotes) },
      { type: 'Fact', content: pick(localFacts) },
      { type: 'Trivia', content: pick(localTrivia).content, meta: pick(localTrivia).meta }
    ]
  } finally {
    loading.value = false
  }
}

function addToMyBrew(item) {
  const saved = JSON.parse(localStorage.getItem('brainbrew') || '[]')
  saved.push({ ...item, id: Date.now() })
  localStorage.setItem('brainbrew', JSON.stringify(saved))
  alert(`${item.type} added to My Brew!`)
}

function addAllToBrew() {
  const saved = JSON.parse(localStorage.getItem('brainbrew') || '[]')
  const newItems = brewSet.value.map(b => ({ ...b, id: Date.now() + Math.random() }))
  localStorage.setItem('brainbrew', JSON.stringify([...saved, ...newItems]))
  alert('All items added to My Brew!')
}

onMounted(refreshBrew)
</script>

<style scoped>
.container {
  background: #fcf8f5;
  min-height: 100vh;
}

.card {
  background-color: #fff8f0;
  border: 1px solid #e0c097;
  transition: transform 0.2s, box-shadow 0.2s;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.15);
}

.btn-brown {
  background-color: #5d4037;
  color: white;
  border: none;
}

.btn-brown:hover {
  background-color: #4e342e;
}

.text-danger {
  font-weight: 600;
}
</style>
