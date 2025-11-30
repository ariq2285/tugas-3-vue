// js/services/api.js
// Simple JSON data service (fetch local JSON). Returns a Promise.
var DataService = (function(){
  var dataUrl = 'data/dataBahanAjar.json';

  function loadAll(){
    return fetch(dataUrl).then(function(res){
      if(!res.ok) throw new Error('Tidak dapat memuat data: ' + res.status);
      return res.json();
    });
  }

  return {
    loadAll: loadAll
  };
})();
