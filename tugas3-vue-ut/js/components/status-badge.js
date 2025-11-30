// js/components/status-badge.js
// Badge status stok: Aman, Menipis, Kosong

Vue.component('status-badge', {
  props: {
    qty: { type: Number, required: true },
    safety: { type: Number, required: true }
  },

  computed: {
    status() {
      if (this.qty === 0) {
        return { text: 'Kosong', cls: 'empty' };
      }
      if (this.qty < this.safety) {
        return { text: 'Menipis', cls: 'warn' };
      }
      return { text: 'Aman', cls: 'safe' };
    }
  },

  template: `
    <span :class="'badge ' + status.cls" :title="'Stok: ' + qty + ' | Safety: ' + safety">
      {{ status.text }}
    </span>
  `
});
