<template>
  <div id="app">
    <Navbar />
    <main class="page-content">
      <router-view />
    </main>
    <Footer />
  </div>
</template>

<script setup>
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'
</script>

<style>
/* make space for fixed navbar + footer */
.page-content {
  padding-top: 80px;  /* adjust if navbar taller */
  padding-bottom: 60px; /* adjust if footer taller */
  min-height: calc(100vh - 140px);
  background-color: #fffdf9;
}
</style>
