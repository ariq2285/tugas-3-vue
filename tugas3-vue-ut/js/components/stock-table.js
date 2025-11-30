// js/components/stock-table.js
Vue.component('ba-stock-table', {
  props: ['stok', 'upbjjList', 'kategoriList'],

  data() {
    return {
      filters: {
        upbjj: '',
        kategori: '',
        lowSafety: false,
        outOfStock: false,
        search: ''
      },

      sortBy: '',
      sortDir: 'asc',

      newItem: this.emptyItem(),
      editingIndex: -1
    };
  },

  watch: {
    'filters.search'(val) {
      // hanya contoh watcher
      // console.log('search berubah:', val);
    },

    'filters.upbjj'(val) {
      // watcher untuk dependent filter
      if (!val) this.filters.kategori = '';
    }
  },

  computed: {
    filtered() {
      let data = [...this.stok];

      const f = this.filters;

      if (f.upbjj) data = data.filter(i => i.upbjj === f.upbjj);
      if (f.kategori) data = data.filter(i => i.kategori === f.kategori);
      if (f.lowSafety) data = data.filter(i => i.qty < i.safety);
      if (f.outOfStock) data = data.filter(i => i.qty === 0);

      if (f.search) {
        const s = f.search.toLowerCase();
        data = data.filter(i =>
          i.kode.toLowerCase().includes(s) ||
          i.judul.toLowerCase().includes(s)
        );
      }

      if (this.sortBy) {
        data.sort((a, b) => {
          let A = a[this.sortBy], B = b[this.sortBy];
          if (typeof A === 'string') { A = A.toLowerCase(); B = B.toLowerCase(); }
          if (A < B) return this.sortDir === 'asc' ? -1 : 1;
          if (A > B) return this.sortDir === 'asc' ? 1 : -1;
          return 0;
        });
      }

      return data;
    }
  },

  methods: {
    emptyItem() {
      return {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ''
      };
    },

    formatRp(v) { return 'Rp ' + Number(v).toLocaleString('id-ID'); },
    formatQty(v) { return v + ' buah'; },

    startEdit(index) {
      this.editingIndex = index;
      this.newItem = Object.assign({}, this.stok[index]);
    },

    cancelEdit() {
      this.editingIndex = -1;
      this.newItem = this.emptyItem();
    },

    saveItem() {
      const n = this.newItem;

      if (!n.kode || !n.judul) return alert('Kode dan Judul wajib diisi.');

      if (this.editingIndex === -1) {
        // create
        if (this.stok.find(s => s.kode === n.kode))
          return alert('Kode sudah ada.');

        this.stok.push(Object.assign({}, n));
      } else {
        // update
        this.$set(this.stok, this.editingIndex, Object.assign({}, n));
      }

      this.$emit('save-stok', this.stok);
      this.cancelEdit();
    },

    deleteItem(i) {
      if (!confirm('Yakin hapus data ini?')) return;
      this.stok.splice(i, 1);
      this.$emit('delete-stok', this.stok);
    },

    setSort(field) {
      if (this.sortBy === field) {
        this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortBy = field;
        this.sortDir = 'asc';
      }
    },

    resetFilters() {
      this.filters = { upbjj: '', kategori: '', lowSafety: false, outOfStock: false, search: '' };
    }
  },

  template: `
    <section>
      <!-- FILTERS -->
      <div class="form-inline">
        <input v-model="filters.search" placeholder="Cari kode/judul" @keyup.enter="$forceUpdate()">

        <select v-model="filters.upbjj">
          <option value="">Semua UPBJJ</option>
          <option v-for="u in upbjjList" :key="u" :value="u">{{ u }}</option>
        </select>

        <select v-model="filters.kategori">
          <option value="">Semua Kategori</option>
          <option v-for="k in kategoriList" :key="k" :value="k">{{ k }}</option>
        </select>

        <label><input type="checkbox" v-model="filters.lowSafety"> Stok < Safety</label>
        <label><input type="checkbox" v-model="filters.outOfStock"> Stok = 0</label>

        <button class="action-btn" @click="resetFilters">Reset</button>
      </div>

      <!-- SORT -->
      <div class="controls small">
        Sort:
        <button class="action-btn" @click="setSort('judul')">Judul</button>
        <button class="action-btn" @click="setSort('qty')">Stok</button>
        <button class="action-btn" @click="setSort('harga')">Harga</button>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th>Kode/Judul</th>
            <th>Kategori</th>
            <th>UPBJJ</th>
            <th>Rak</th>
            <th>Harga</th>
            <th>Qty</th>
            <th>Safety</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(item, i) in filtered" :key="item.kode">
            <td>
              <strong>{{ item.kode }}</strong>
              <div class="small">{{ item.judul }}</div>
            </td>

            <td>{{ item.kategori }}</td>
            <td>{{ item.upbjj }}</td>
            <td>{{ item.lokasiRak }}</td>
            <td>{{ formatRp(item.harga) }}</td>
            <td>{{ formatQty(item.qty) }}</td>
            <td>{{ formatQty(item.safety) }}</td>

            <td>
              <div class="tooltip">
                <status-badge :qty="item.qty" :safety="item.safety"></status-badge>
                <div class="tip" v-html="item.catatanHTML"></div>
              </div>
            </td>

            <td>
              <button class="action-btn" @click="startEdit(i)">Edit</button>
              <button class="action-btn" @click="deleteItem(i)">Delete</button>
            </td>
          </tr>

          <!-- ADD / EDIT -->
          <tr>
            <td colspan="9">
              <form @submit.prevent="saveItem" class="form-inline">
                <input v-model="newItem.kode" placeholder="Kode" :disabled="editingIndex>=0">
                <input v-model="newItem.judul" placeholder="Judul">
                <select v-model="newItem.kategori">
                  <option value="">Kategori</option>
                  <option v-for="k in kategoriList" :key="k" :value="k">{{ k }}</option>
                </select>
                <select v-model="newItem.upbjj">
                  <option value="">UPBJJ</option>
                  <option v-for="u in upbjjList" :key="u" :value="u">{{ u }}</option>
                </select>
                <input v-model="newItem.lokasiRak" placeholder="Rak">
                <input v-model.number="newItem.harga" type="number" placeholder="Harga">
                <input v-model.number="newItem.qty" type="number" placeholder="Qty">
                <input v-model.number="newItem.safety" type="number" placeholder="Safety">
                <input v-model="newItem.catatanHTML" placeholder="Catatan HTML">

                <button class="action-btn" type="submit">Simpan</button>
                <button class="action-btn" @click.prevent="cancelEdit">Batal</button>
              </form>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  `
});
