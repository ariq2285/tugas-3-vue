// js/components/order-form.js
Vue.component('order-form', {
  props: ['paketList', 'pengirimanList'],

  data() {
    return {
      form: {
        doNo: '',
        nim: '',
        nama: '',
        ekspedisi: '',
        paket: '',
        tanggalKirim: '',
        total: 0,
        perjalanan: []
      },

      paketDetail: null
    };
  },

  methods: {
    onPaketChange() {
      const p = this.paketList.find(p => p.kode === this.form.paket);
      this.paketDetail = p || null;
      this.form.total = p ? p.harga : 0;
    },

    submitDO() {
      if (!this.form.nim || !this.form.nama || !this.form.paket)
        return alert('Lengkapi NIM, Nama, dan Paket.');

      const now = new Date();

      this.form.tanggalKirim = this.form.tanggalKirim || now.toISOString().slice(0,10);

      this.form.perjalanan = [{
        waktu: now.toISOString().slice(0,19).replace('T',' '),
        keterangan: 'Order dibuat'
      }];

      this.$emit('create-do', Object.assign({}, this.form));

      alert('DO berhasil dibuat.');

      this.form = {
        doNo: '',
        nim: '',
        nama: '',
        ekspedisi: '',
        paket: '',
        tanggalKirim: '',
        total: 0,
        perjalanan: []
      };
      this.paketDetail = null;
    },

    formatRp(v) { return 'Rp ' + Number(v).toLocaleString('id-ID'); }
  },

  template: `
    <section>
      <h3>Buat Delivery Order (DO)</h3>

      <form @submit.prevent="submitDO" class="form-inline">
        <input v-model="form.nim" placeholder="NIM">
        <input v-model="form.nama" placeholder="Nama">
        
        <select v-model="form.ekspedisi">
          <option value="">Pilih Ekspedisi</option>
          <option v-for="e in pengirimanList" :key="e.kode" :value="e.kode">{{ e.nama }}</option>
        </select>

        <select v-model="form.paket" @change="onPaketChange">
          <option value="">Pilih Paket</option>
          <option v-for="p in paketList" :key="p.kode" :value="p.kode">{{ p.kode }} — {{ p.nama }}</option>
        </select>

        <input type="date" v-model="form.tanggalKirim">

        <div>Total: <strong>{{ formatRp(form.total) }}</strong></div>

        <button type="submit" class="action-btn">Buat DO</button>
      </form>

      <div v-if="paketDetail" class="paket-detail">
        <h4>Isi Paket:</h4>
        <ul>
          <li v-for="i in paketDetail.isi" :key="i">{{ i }}</li>
        </ul>
      </div>
    </section>
  `
});
