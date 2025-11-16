<template>
  <header :class="['navbar', { 'scrolled': scrolled, 'menu-open': isMenuOpen }]">
    <div class="container">
      <div class="navbar-container">
        <router-link to="/" class="logo" @click="closeMenu">
          <span class="logo-icon">☕</span>
          <span class="logo-text">BrainBrew     </span>
        </router-link>

        <button 
          class="menu-toggle" 
          @click="toggleMenu"
          aria-label="Toggle navigation menu"
        >
          <span class="hamburger" :class="{ 'active': isMenuOpen }">
            <span class="bar"></span>
            <span class="bar"></span>
            <span class="bar"></span>
          </span>
        </button>

        <nav class="nav-links" :class="{ 'active': isMenuOpen }">
          <ul>
            <li v-for="(item, index) in navItems" :key="item.path" :style="`--i: ${index + 1}`">
              <router-link 
                :to="item.path" 
                class="nav-link"
                :class="{ 'active': $route.path === item.path }"
                @click="closeMenu"
              >
                <span class="link-text">{{ item.name }}</span>
                <span class="link-underline"></span>
              </router-link>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const scrolled = ref(false);
const isMenuOpen = ref(false);

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'My Brew', path: '/brew' },
  { name: 'Explore', path: '/explore' },
];

function handleScroll() {
  scrolled.value = window.scrollY > 20;
}

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value;
  document.body.style.overflow = isMenuOpen.value ? 'hidden' : '';
}

function closeMenu() {
  isMenuOpen.value = false;
  document.body.style.overflow = '';
}

// Close menu when route changes
watch(() => route.path, () => {
  closeMenu();
});

onMounted(() => {
  window.addEventListener('scroll', handleScroll);
  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    const nav = document.querySelector('.nav-links');
    const menuToggle = document.querySelector('.menu-toggle');
    if (isMenuOpen.value && !nav.contains(e.target) && !menuToggle.contains(e.target)) {
      closeMenu();
    }
  });
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
  document.body.style.overflow = '';
  document.removeEventListener('click', closeMenu);
});
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: rgba(255, 248, 240, 0.9);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  border-bottom: 1px solid rgba(111, 78, 55, 0.1);
  padding: 0.5rem 0;
}

.navbar.scrolled {
  padding: 0.5rem 0;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  background: rgba(255, 248, 240, 0.98);
}

.navbar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
}

.logo {
  margin-right: 3rem; /* Add space after the logo */
}

.logo {
  display: flex;
  align-items: center;
  text-decoration: none;
  font-weight: 700;
  font-size: 1.5rem;
  color: var(--primary-color);
  transition: transform 0.3s ease;
}

.logo:hover {
  transform: scale(1.05);
}

.logo-icon {
  margin-right: 0.5rem;
  font-size: 1.8rem;
}

.menu-toggle {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  z-index: 1001;
}

.hamburger {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 24px;
  height: 18px;
  position: relative;
  transition: all 0.3s ease;
}

.bar {
  display: block;
  width: 100%;
  height: 2px;
  background-color: var(--primary-color);
  border-radius: 2px;
  transition: all 0.3s ease;
  transform-origin: center;
}

.hamburger.active .bar:nth-child(1) {
  transform: translateY(8px) rotate(45deg);
}

.hamburger.active .bar:nth-child(2) {
  opacity: 0;
}

.hamburger.active .bar:nth-child(3) {
  transform: translateY(-8px) rotate(-45deg);
}

.nav-links {
  display: flex;
  align-items: center;
}

.nav-links ul {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 2rem;
}

.nav-link {
  position: relative;
  color: var(--text-color);
  text-decoration: none;
  font-weight: 500;
  font-size: 1rem;
  padding: 0.5rem 0;
  transition: color 0.3s ease;
  display: inline-block;
}

.nav-link:hover,
.nav-link.active {
  color: var(--primary-color);
}

.link-underline {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 2px;
  background-color: var(--primary-color);
  transition: width 0.3s ease;
}

.nav-link:hover .link-underline,
.nav-link.active .link-underline {
  width: 100%;
}

/* Mobile menu styles */
@media (max-width: 768px) {
  .menu-toggle {
    display: block;
  }

  .nav-links {
    position: fixed;
    top: 0;
    right: -100%;
    width: 80%;
    height: 100vh;
    background: rgba(255, 248, 240, 0.98);
    backdrop-filter: blur(10px);
    flex-direction: column;
    justify-content: center;
    align-items: center;
    transition: right 0.4s ease-in-out;
    padding: 2rem;
    box-shadow: -5px 0 20px rgba(0, 0, 0, 0.1);
    z-index: 1000;
  }

  .nav-links.active {
    right: 0;
  }

  .nav-links ul {
    flex-direction: column;
    align-items: center;
    width: 100%;
  }

  .nav-links li {
    opacity: 0;
    transform: translateX(20px);
    animation: fadeInRight 0.5s ease forwards;
    animation-delay: calc(0.1s * var(--i));
  }

  .nav-link {
    font-size: 1.2rem;
    padding: 1rem 0;
  }

  @keyframes fadeInRight {
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
}
</style>


