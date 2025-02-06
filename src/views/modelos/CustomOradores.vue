<template>
  <div class="table-container">
    <div class="table-column">
      <div class="table-responsive">
        <table class="table table-blue">
          <thead>
            <tr>
              <th>A favor:</th>
              <th>Chamado?</th>
              <th>Falou?</th>
            </tr>
          </thead>          
        </table>
      </div>
    </div>
    <div class="table-column">
      <div class="table-responsive">
        <table class="table table-red">
          <thead>
            <tr>
              <th>Contra:</th>
              <th>Chamado?</th>
              <th>Falou?</th>
            </tr>
          </thead>          
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.table-container {
  display: flex;
  width: 100%;
  justify-content: center;
  align-items: stretch;
}

.table-column {
  flex: 1;
}

.table-responsive {
  overflow: hidden;
}

.table-blue {
  background-color: #cff4fc; 
}

.table-red {
  background-color: #f8d7da;
}

.table {
  width: 100%;
  text-align: left;
}

.table th {
  font-weight: bold;
  background-color: inherit;
}

.table td {
  vertical-align: middle;
}

.table tbody tr:nth-child(odd) {
  background-color: rgba(0, 0, 0, 0.05);
}

table input[type='checkbox'] {
  margin: 0;
  transform: scale(1.2);
}
</style>
