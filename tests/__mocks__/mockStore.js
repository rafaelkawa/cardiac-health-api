// tests/__mocks__/mockStore.js
// Armazém compartilhado para os mocks de integração

const store = {
  users: [],
  records: [],
  nextUserId: 1,
  nextRecordId: 1,
  reset() {
    this.users = [];
    this.records = [];
    this.nextUserId = 1;
    this.nextRecordId = 1;
  },
};

module.exports = store;
