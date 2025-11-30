// js/components/app-modal.js
// Modal sederhana untuk konfirmasi atau form kecil

Vue.component('app-modal', {
  props: {
    show: { type: Boolean, required: true },
    title: { type: String, default: '' }
  },

  methods: {
    close() {
      this.$emit('update:show', false);
    }
  },

  template: `
    <div v-if="show" class="modal-overlay" @click.self="close">
      <div class="modal-box">
        <header class="modal-header">
          <strong>{{ title }}</strong>
          <button class="modal-close-btn" @click="close">×</button>
        </header>

        <section class="modal-body">
          <slot></slot>
        </section>

        <footer class="modal-footer">
          <button class="action-btn" @click="close">Tutup</button>
        </footer>
      </div>
    </div>
  `
});
