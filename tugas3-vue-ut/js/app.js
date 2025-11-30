// js/app.js
// Vue 2 root app with localStorage persistence
// Local storage key
var LS_KEY = 'sitta_data_v1';

// helper: deep clone
function clone(v){ return JSON.parse(JSON.stringify(v)); }

/*
 DataService
 - tries to get data from localStorage first
 - if not present, fetches data/dataBahanAjar.json via fetch
 - provides load() which resolves with an object containing keys:
   { upbjjList, kategoriList, pengirimanList, paket, stok, tracking }
 - saveAll(data) saves to localStorage
*/
var DataService = (function(){
  function load(){
    return new Promise(function(resolve, reject){
      try {
        var ls = localStorage.getItem(LS_KEY);
        if(ls){
          var parsed = JSON.parse(ls);
          return resolve(parsed);
        }
      } catch(e){
        console.warn('localStorage read error', e);
      }
      // fallback: fetch JSON from data file
      fetch('data/dataBahanAjar.json').then(function(res){
        if(!res.ok) throw new Error('Gagal memuat data: ' + res.status);
        return res.json();
      }).then(function(json){
        // ensure arrays exist
        var base = {
          upbjjList: json.upbjjList || [],
          kategoriList: json.kategoriList || [],
          pengirimanList: json.pengirimanList || [],
          paket: json.paket || [],
          stok: json.stok || [],
          tracking: json.tracking || []
        };
        try {
          localStorage.setItem(LS_KEY, JSON.stringify(base));
        } catch(e){ console.warn('localStorage write failed', e); }
        resolve(base);
      }).catch(function(err){
        reject(err);
      });
    });
  }

  function saveAll(payload){
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(payload));
      return true;
    } catch(e){
      console.error('Failed save to localStorage', e);
      return false;
    }
  }

  return {
    load: load,
    saveAll: saveAll
  };
})();

/* Vue root instance */
new Vue({
  el: '#app',
  data: {
    tab: 'stok',
    upbjjList: [],
    kategoriList: [],
    pengirimanList: [],
    paket: [],
    stok: [],
    tracking: []
  },
  created: function(){
    var self = this;
    DataService.load().then(function(data){
      // ensure cloned copies for reactivity and to avoid mutating the original object reference
      self.upbjjList = data.upbjjList || [];
      self.kategoriList = data.kategoriList || [];
      self.pengirimanList = data.pengirimanList || [];
      self.paket = data.paket || [];
      self.stok = data.stok || [];
      self.tracking = data.tracking || [];
      console.info('Data loaded (localStorage or JSON).');
    }).catch(function(err){
      console.error(err);
      alert('Gagal memuat data. Buka console untuk detil.');
    });
  },
  methods: {
    // central save - persist whole dataset to localStorage
    persistAll: function(){
      var payload = {
        upbjjList: this.upbjjList,
        kategoriList: this.kategoriList,
        pengirimanList: this.pengirimanList,
        paket: this.paket,
        stok: this.stok,
        tracking: this.tracking
      };
      var ok = DataService.saveAll(payload);
      if(ok) {
        console.info('Data tersimpan di localStorage.');
      } else {
        alert('Gagal menyimpan ke localStorage. Pastikan storage tidak penuh.');
      }
    },

    // Handlers called by child components via events
    handleSaveStok: function(newStok){
      // newStok is expected to be the updated stok array
      this.stok = clone(newStok);
      this.persistAll();
    },

    handleSaveTracking: function(newTracking){
      this.tracking = clone(newTracking);
      this.persistAll();
    },

    handleCreateDO: function(doObj){
      // doObj is an object with fields produced by order-form component
      // create DO key and push into tracking array
      var key = doObj.doNo || this.generateDONo();
      var entry = {};
      entry[key] = clone(doObj);
      // maintain as array of objects like original JSON
      this.tracking.push(entry);
      this.persistAll();
      alert('DO ' + key + ' berhasil ditambahkan dan disimpan di localStorage.');
    },

    generateDONo: function(){
      var year = (new Date()).getFullYear();
      // produce DOYYYY-xxxx where xxxx is sequence based on existing tracking
      var prefix = 'DO' + year + '-';
      // extract existing numbers
      var seqs = this.tracking.map(function(t){
        var k = Object.keys(t)[0];
        if(k && k.indexOf(prefix) === 0){
          return k.slice(prefix.length).replace(/^0+/, '') || '0';
        }
        return null;
      }).filter(Boolean).map(function(s){ return Number(s); });
      var next = 1;
      if(seqs.length) next = Math.max.apply(null, seqs) + 1;
      var formatted = String(next).padStart(3, '0');
      return prefix + formatted;
    },

    // utility to reset localStorage back to original JSON (useful for testing)
    resetToOriginal: function(){
      if(!confirm('Reset data pada localStorage dan reload dengan data dari data/dataBahanAjar.json?')) return;
      // remove LS and reload page to trigger fetch fallback
      try { localStorage.removeItem(LS_KEY); } catch(e) {}
      location.reload();
    }
  }
});
