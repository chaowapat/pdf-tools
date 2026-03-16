<script setup lang="ts">
import { ref } from 'vue'

interface AffiliateProduct {
  name: string
  description: string
  features: string[]
  badge: string
  link: string
  color: string
}

const products = ref<AffiliateProduct[]>([
  {
    name: 'Adobe Acrobat Pro',
    description: 'Industry-standard PDF editor with advanced features',
    features: ['Edit PDF text & images', 'Convert to/from any format', 'E-signatures', 'OCR technology', 'Mobile app included'],
    badge: 'Most Popular',
    link: 'https://www.adobe.com/acrobat.html',
    color: 'red'
  },
  {
    name: 'PDFelement',
    description: 'Affordable yet powerful PDF editor for Windows',
    features: ['Edit PDFs easily', 'Batch processing', 'Form creation', 'Cloud integration', '40% cheaper than Adobe'],
    badge: 'Best Value',
    link: 'https://pdf.wondershare.com/',
    color: 'blue'
  },
  {
    name: 'Nitro PDF Pro',
    description: 'Fast and lightweight PDF productivity tool',
    features: ['Edit & convert PDFs', 'Compare documents', 'eSignatures', 'Team collaboration', 'API available'],
    badge: 'Fast Performance',
    link: 'https://www.gonitro.com/',
    color: 'orange'
  },
  {
    name: 'Foxit PDF Editor',
    description: 'Feature-rich PDF editor with enterprise solutions',
    features: ['Edit PDF content', 'Protect & sign', 'Organize PDFs', 'Advanced OCR', 'MS Office integration'],
    badge: 'Enterprise Ready',
    link: 'https://www.foxit.com/pdf-editor/',
    color: 'purple'
  },
  {
    name: 'Smallpdf Pro',
    description: 'Simple online PDF tools for everyday use',
    features: ['21+ PDF tools', 'Compress PDF', 'Convert to Excel/Word', 'Desktop version', 'Unlimited usage'],
    badge: 'User Friendly',
    link: 'https://smallpdf.com/pro',
    color: 'green'
  },
  {
    name: 'Soda PDF',
    description: 'Complete PDF solution with smart features',
    features: ['Edit & review', 'Create forms', ' Bates stamping', 'Redaction tools', 'Cloud storage'],
    badge: 'All-in-One',
    link: 'https://www.sodapdf.com/',
    color: 'yellow'
  }
])
</script>

<template>
  <div class="affiliate-section">
    <!-- Header -->
    <div class="affiliate-header">
      <h2 class="affiliate-title">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Need More Advanced PDF Tools?
      </h2>
      <p class="affiliate-description">
        For complex tasks like editing, form creation, OCR, and batch processing, try these professional PDF solutions.
      </p>
    </div>

    <!-- Products Grid -->
    <div class="products-grid">
      <a
        v-for="product in products"
        :key="product.name"
        :href="product.link"
        target="_blank"
        rel="sponsored nofollow"
        class="product-card"
        :class="`product-card--${product.color}`"
      >
        <!-- Badge -->
        <span class="product-badge" :class="`product-badge--${product.color}`">
          {{ product.badge }}
        </span>

        <!-- Icon -->
        <div class="product-icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>

        <!-- Content -->
        <h3 class="product-name">{{ product.name }}</h3>
        <p class="product-description">{{ product.description }}</p>

        <!-- Features -->
        <ul class="product-features">
          <li v-for="feature in product.features.slice(0, 4)" :key="feature">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            {{ feature }}
          </li>
        </ul>

        <!-- CTA -->
        <div class="product-cta">
          <span class="product-cta-text">Try {{ product.name }}</span>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </div>

        <!-- Sponsored tag -->
        <span class="sponsored-tag">Sponsored</span>
      </a>
    </div>

    <!-- Footer Note -->
    <p class="affiliate-footer">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      Our free tools above handle merge & split. For advanced features, consider these professional solutions.
      Links may contain affiliate links.
    </p>
  </div>
</template>

<style scoped>
.affiliate-section {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 2rem 0;
}

.affiliate-header {
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
}

.affiliate-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  margin: 0 0 1rem;
  font-size: 1.75rem;
  font-weight: 700;
  color: #1e293b;
}

.affiliate-title svg {
  width: 2rem;
  height: 2rem;
  color: #f59e0b;
}

.affiliate-description {
  margin: 0;
  font-size: 1rem;
  color: #64748b;
  line-height: 1.6;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}

.product-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.5rem;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 1rem;
  text-decoration: none;
  transition: all 0.3s ease;
  overflow: hidden;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
  border-color: #cbd5e1;
}

.product-card--red {
  background: linear-gradient(135deg, #fef2f2 0%, #ffffff 100%);
}

.product-card--red:hover {
  border-color: #fecaca;
}

.product-card--blue {
  background: linear-gradient(135deg, #eff6ff 0%, #ffffff 100%);
}

.product-card--blue:hover {
  border-color: #bfdbfe;
}

.product-card--orange {
  background: linear-gradient(135deg, #fff7ed 0%, #ffffff 100%);
}

.product-card--orange:hover {
  border-color: #fed7aa;
}

.product-card--purple {
  background: linear-gradient(135deg, #faf5ff 0%, #ffffff 100%);
}

.product-card--purple:hover {
  border-color: #e9d5ff;
}

.product-card--green {
  background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%);
}

.product-card--green:hover {
  border-color: #bbf7d0;
}

.product-card--yellow {
  background: linear-gradient(135deg, #fefce8 0%, #ffffff 100%);
}

.product-card--yellow:hover {
  border-color: #fef08a;
}

.product-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  padding: 0.25rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.product-badge--red {
  background-color: #fecaca;
  color: #dc2626;
}

.product-badge--blue {
  background-color: #bfdbfe;
  color: #2563eb;
}

.product-badge--orange {
  background-color: #fed7aa;
  color: #ea580c;
}

.product-badge--purple {
  background-color: #e9d5ff;
  color: #9333ea;
}

.product-badge--green {
  background-color: #bbf7d0;
  color: #16a34a;
}

.product-badge--yellow {
  background-color: #fef08a;
  color: #ca8a04;
}

.product-icon {
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f1f5f9;
  border-radius: 0.75rem;
  color: #64748b;
}

.product-card--red .product-icon {
  background-color: #fecaca;
  color: #dc2626;
}

.product-card--blue .product-icon {
  background-color: #bfdbfe;
  color: #2563eb;
}

.product-card--orange .product-icon {
  background-color: #fed7aa;
  color: #ea580c;
}

.product-card--purple .product-icon {
  background-color: #e9d5ff;
  color: #9333ea;
}

.product-card--green .product-icon {
  background-color: #bbf7d0;
  color: #16a34a;
}

.product-card--yellow .product-icon {
  background-color: #fef08a;
  color: #ca8a04;
}

.product-icon svg {
  width: 1.5rem;
  height: 1.5rem;
}

.product-name {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
}

.product-description {
  margin: 0;
  font-size: 0.875rem;
  color: #64748b;
  line-height: 1.5;
}

.product-features {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.product-features li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.813rem;
  color: #475569;
}

.product-features li svg {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
  color: #22c55e;
}

.product-cta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-top: auto;
  padding: 0.75rem 1rem;
  background-color: #1e293b;
  color: white;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  transition: all 0.2s ease;
}

.product-card:hover .product-cta {
  background-color: #334155;
}

.product-cta svg {
  width: 1rem;
  height: 1rem;
}

.sponsored-tag {
  position: absolute;
  bottom: 0.5rem;
  right: 1rem;
  font-size: 0.625rem;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.affiliate-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin: 1rem auto 0;
  max-width: 500px;
  padding: 1rem;
  background-color: #fefce8;
  border: 1px solid #fef08a;
  border-radius: 0.5rem;
  font-size: 0.813rem;
  color: #854d0e;
  text-align: center;
}

.affiliate-footer svg {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
}

@media (max-width: 640px) {
  .products-grid {
    grid-template-columns: 1fr;
  }

  .affiliate-title {
    font-size: 1.5rem;
  }
}
</style>
