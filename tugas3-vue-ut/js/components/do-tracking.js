// js/components/do-tracking.js
Vue.component('do-tracking', {
  props: ['tracking', 'paketList'],

  data() {
    return {
      search: '',
      newProgress: '',
    };
  },

  computed: {
    flatTracking() {
      return this.tracking.map(obj => {
        const key = Object.keys(obj)[0];
        return { key, data: obj[key] };
      });
    },

    results() {
      const q = this.search.toLowerCase().trim();

      if (!q) return this.flatTracking;

      return this.flatTracking.filter(r =>
        r.key.toLowerCase().includes(q) ||
        r.data.nim.toLowerCase().includes(q)
      );
    }
  },

  mounted() {
    window.addEventListener('keydown', this.handleKeys);
  },

  beforeDestroy() {
    window.removeEventListener('keydown', this.handleKeys);
  },

  methods: {
    handleKeys(e) {
      if (e.key === 'Enter') this.$forceUpdate();
      if (e.key === 'Escape') this.search = '';
    },

    addProgress(key) {
      if (!this.newProgress) return alert('Isi keterangan progress');

      const idx = this.tracking.findIndex(t => Object.keys(t)[0] === key);
      if (idx === -1) return;

      const obj = this.tracking[idx][key];

      obj.perjalanan.push({
        waktu: new Date().toISOString().slice(0,19).replace('T', ' '),
        keterangan: this.newProgress
      });

      obj.status = 'Dalam Perjalanan';

      this.$emit('save-tracking', this.tracking);
      this.newProgress = '';
    },

    formatDate(d) {
      const t = new Date(d);
      return t.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    }
  },

  template: `
    <section>
      <h3>Tracking Pengiriman DO</h3>

      <div class="form-inline">
        <input v-model="search" placeholder="Cari DO / NIM (Enter untuk cari)">
      </div>

      <div v-for="r in results" :key="r.key" class="tracking-card">
        <strong>{{ r.key }}</strong>
        <div>{{ r.data.nama }} ({{ r.data.nim }})</div>
        <div>Ekspedisi: {{ r.data.ekspedisi }}</div>
        <div>Tanggal Kirim: {{ formatDate(r.data.tanggalKirim) }}</div>

        <div class="small">Paket: {{ r.data.paket }} — Total: Rp {{ r.data.total.toLocaleString('id-ID') }}</div>

        <ol>
          <li v-for="p in r.data.perjalanan" :key="p.waktu">
            <small>{{ p.waktu }} — {{ p.keterangan }}</small>
          </li>
        </ol>

        <div class="form-inline">
          <input v-model="newProgress" placeholder="Tambah progress">
          <button class="action-btn" @click="addProgress(r.key)">Tambah</button>
        </div>
      </div>
    </section>
  `
});
