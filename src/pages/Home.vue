<template>
  <div class="home">
    <!-- Hero Section -->
    <section class="hero">
      <div class="container">
        <div class="hero-content">
          <h1 class="hero-title">Welcome to BrainBrew</h1>
          <p class="hero-subtitle">Sip on knowledge, one cup at a time</p>
          <div class="hero-actions">
            <button 
              class="btn btn-primary" 
              @click="refreshBrew" 
              :disabled="loading"
            >
              <span v-if="loading" class="spinner"></span>
              {{ loading ? 'Brewing...' : 'Refresh Brew' }}
            </button>
            <button 
              class="btn btn-outline" 
              @click="addAllToBrew" 
              :disabled="brewSet.length === 0"
            >
              Add All to Brew
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Brew Cards Section -->
    <section class="brew-section">
      <div class="container">
        <h2 class="section-title">Today's Brew</h2>
        
        <div v-if="error" class="error-message">
          <span class="error-icon">⚠️</span>
          <p>Couldn't load online brews — using local brew instead.</p>
        </div>

        <div class="brew-grid">
          <div 
            v-for="(item, index) in brewSet" 
            :key="item.type" 
            class="brew-card fade-in"
            :style="`--delay: ${index * 0.1}s`"
          >
            <div class="card-content">
              <div class="card-header">
                <span class="card-badge">{{ item.type }}</span>
                <h3 class="card-title">{{ getCardTitle(item.type) }}</h3>
              </div>
              
              <div class="card-body">
                <p class="card-text">{{ item.content }}</p>
                <p v-if="item.meta" class="card-meta">
                  <span class="meta-icon">ℹ️</span>
                  {{ item.meta }}
                </p>
              </div>

              <div class="card-actions">
                <button 
                  class="btn btn-primary btn-sm" 
                  @click="addToMyBrew(item)"
                >
                  <span class="btn-icon">+</span>
                  Add to Brew
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useBrewStore } from '../store/brewStore';

const brewStore = useBrewStore();

const brewSet = ref([]);
const loading = ref(false);
const error = ref(false);

// Local fallback data
const localQuotes = [
  "Stay curious — every day brings new flavors of knowledge.",
  "Sip slowly, think deeply.",
  "Your thoughts are the aroma of your mind — keep them rich.",
  "Progress is brewed one idea at a time."
];

const localFacts = [
  "Honey never spoils — archaeologists found 3000-year-old honey still edible.",
  "Octopuses have three hearts and blue blood.",
  "Hot water freezes faster than cold water — known as the Mpemba effect.",
  "Humans share 60% of their DNA with bananas!"
];

const localTrivia = [
  { content: "What is the rarest M&M color?", meta: "Category: Food — Difficulty: Easy" },
  { content: "Which planet is known as the Morning Star?", meta: "Category: Space — Difficulty: Easy" },
  { content: "What language has the most words?", meta: "Category: Language — Difficulty: Medium" },
  { content: "Who painted 'The Persistence of Memory'?", meta: "Category: Art — Difficulty: Medium" }
];

function getCardTitle(type) {
  const titles = {
    'Quote': 'Daily Inspiration',
    'Fact': 'Did You Know?',
    'Trivia': 'Brain Teaser'
  };
  return titles[type] || type;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function fetchOnlineBrew() {
  const [quote, fact, trivia] = await Promise.allSettled([
    fetch('https://api.quotable.io/random').then(r => r.json()),
    fetch('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en').then(r => r.json()),
    fetch('https://opentdb.com/api.php?amount=1&type=multiple').then(r => r.json())
  ]);

  const triviaResult = trivia.value?.results?.[0];

  return [
    {
      type: 'Quote',
      content: quote.status === 'fulfilled' ? `"${quote.value.content}"` : pick(localQuotes),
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
  ];
}

async function refreshBrew() {
  loading.value = true;
  error.value = false;
  
  try {
    const newBrew = await fetchOnlineBrew();
    brewSet.value = newBrew;
  } catch (e) {
    error.value = true;
    // Fallback to local data if all APIs fail
    brewSet.value = [
      { type: 'Quote', content: pick(localQuotes) },
      { type: 'Fact', content: pick(localFacts) },
      { type: 'Trivia', ...pick(localTrivia) }
    ];
  } finally {
    loading.value = false;
  }
}

function addToMyBrew(item) {
  const brew = {
    type: item.type,
    content: item.content,
    meta: item.meta || ''
  };
  
  const added = brewStore.addBrew(brew);
  
  if (added) {
    showToast(`${item.type} added to your brew!`, 'success');
  } else {
    showToast('This item is already in your brew!', 'warning');
  }
}

function addAllToBrew() {
  if (brewSet.value.length === 0) return;
  
  const brewsToAdd = brewSet.value.map(item => ({
    type: item.type,
    content: item.content,
    meta: item.meta || ''
  }));
  
  const addedCount = brewStore.addMultipleBrews(brewsToAdd).length;
  
  if (addedCount > 0) {
    showToast(`Added ${addedCount} items to your brew!`, 'success');
  } else {
    showToast('All items are already in your brew!', 'info');
  }
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('show');
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, 3000);
  }, 100);
}

onMounted(() => {
  refreshBrew();
  // Add animation class to body when component is mounted
  document.body.classList.add('page-loaded');
});
</script>

<style scoped>
.home {
  padding-top: 1rem;
}

/* Hero Section */
.hero {
  background: linear-gradient(135deg, rgba(111, 78, 55, 0.1) 0%, rgba(255, 248, 240, 0.5) 100%);
  border-radius: var(--border-radius);
  padding: 4rem 0;
  margin-bottom: 3rem;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml;utf8,<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M30,50 Q50,40 70,50 T90,50" fill="none" stroke="%23A67B5B" stroke-width="0.5" opacity="0.2"/></svg>');
  opacity: 0.3;
  z-index: 0;
}

.hero-content {
  position: relative;
  z-index: 1;
  max-width: 800px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.hero-title {
  font-size: 3rem;
  font-weight: 800;
  color: var(--primary-color);
  margin-bottom: 1rem;
  line-height: 1.2;
  background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: 1.25rem;
  color: var(--text-light);
  margin-bottom: 2rem;
  font-weight: 400;
}

.hero-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

/* Brew Section */
.brew-section {
  padding: 2rem 0 4rem;
}

.section-title {
  text-align: center;
  font-size: 2rem;
  color: var(--primary-color);
  margin-bottom: 2.5rem;
  position: relative;
  display: inline-block;
  left: 50%;
  transform: translateX(-50%);
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 0;
  width: 100%;
  height: 3px;
  background: linear-gradient(90deg, var(--primary-color), transparent);
  border-radius: 3px;
}

.brew-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
}

.brew-card {
  background: white;
  border-radius: var(--border-radius);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  opacity: 0;
  animation: fadeInUp 0.6s ease forwards;
  animation-delay: var(--delay, 0s);
  border: 1px solid rgba(111, 78, 55, 0.1);
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.brew-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.card-content {
  padding: 1.5rem;
  height: 100%;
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

/* Toast styles */
.toast {
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%) translateY(100%);
  background: var(--primary-color);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 50px;
  font-size: 0.9rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  opacity: 0;
  transition: all 0.3s ease;
}

.toast.show {
  transform: translateX(-50%) translateY(0);
  opacity: 1;
}

.toast-success {
  background: #4caf50;
}

.toast-warning {
  background: #ff9800;
}

.toast-info {
  background: #2196f3;
}
</style>
