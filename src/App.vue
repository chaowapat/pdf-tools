<script setup lang="ts">
import { ref } from 'vue'
import MergePanel from './components/MergePanel.vue'
import SplitPanel from './components/SplitPanel.vue'
import AffiliateSection from './components/AffiliateSection.vue'

const activeTab = ref<'merge' | 'split'>('merge')
</script>

<template>
  <div class="app">
    <!-- Header -->
    <header class="app-header">
      <div class="app-header__content">
        <div class="app-header__title">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h1>PDF Tools</h1>
        </div>
        <p class="app-header__subtitle">
          Merge and split PDF files entirely in your browser
        </p>
      </div>
    </header>

    <!-- Main content -->
    <main class="app-main">
      <div class="app-container">
        <!-- Tab navigation -->
        <nav class="app-tabs">
          <button
            class="app-tab"
            :class="{ 'app-tab--active': activeTab === 'merge' }"
            @click="activeTab = 'merge'"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z" />
            </svg>
            Merge PDFs
          </button>
          <button
            class="app-tab"
            :class="{ 'app-tab--active': activeTab === 'split' }"
            @click="activeTab = 'split'"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            Split PDF
          </button>
        </nav>

        <!-- Panels -->
        <div class="app-content">
          <MergePanel v-if="activeTab === 'merge'" />
          <SplitPanel v-else />
        </div>
      </div>

      <!-- Affiliate Section -->
      <AffiliateSection />
    </main>

    <!-- Footer -->
    <footer class="app-footer">
      <p class="app-footer__text">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        All PDF processing happens in your browser. Your files never leave your device.
      </p>
    </footer>
  </div>
</template>

<style scoped>
.app {
  min-height-screen: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem 1rem;
}

.app-header__content {
  max-width: 6xl;
  margin: 0 auto;
  text-align: center;
}

.app-header__title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  margin: 0 0 0.5rem;
}

.app-header__title svg {
  width: 2.5rem;
  height: 2.5rem;
}

.app-header__title h1 {
  margin: 0;
  font-size: 2rem;
  font-weight: 700;
}

.app-header__subtitle {
  margin: 0;
  font-size: 1rem;
  opacity: 0.9;
}

.app-main {
  flex: 1;
  padding: 2rem 1rem;
}

.app-container {
  max-width: 6xl;
  margin: 0 auto;
}

.app-tabs {
  display: inline-flex;
  gap: 0.25rem;
  padding: 0.25rem;
  background-color: #f1f5f9;
  border-radius: 0.75rem;
  margin-bottom: 1.5rem;
}

.app-tab {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: none;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
}

.app-tab svg {
  width: 1.25rem;
  height: 1.25rem;
}

.app-tab:hover {
  color: #475569;
}

.app-tab--active {
  background-color: white;
  color: #3b82f6;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.app-content {
  background-color: white;
  border-radius: 1rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  padding: 2rem;
}

.app-footer {
  padding: 1.5rem 1rem;
  text-align: center;
}

.app-footer__text {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  font-size: 0.875rem;
  color: #64748b;
}

.app-footer__text svg {
  width: 1rem;
  height: 1rem;
}
</style>
