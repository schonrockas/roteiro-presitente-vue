<script setup lang="ts">

</script>

<template>
  <div class="col-md-3 col-lg-2 col-sm-3 col-xs-3 menu-lateral">
    <div class="alc-layout">
      <div class="alc-layout__content">
        <div class="nav-scrollable-container">
          <ul class="nav flex-column">
            <li class="mt-3 text-center">
              <div class="col-sm title">
                <h5> ROTEIROS </h5>
              </div>
            </li>
            <li class="mt-3 text-center "></li>
            <li class="nav-item sub-title">
              <button class="btn btn-link" id="botao" @click="">
                Novo Roteiro</button>
            </li>
            <li class="nav-item sub-title">
              <RouterLink to='/rots'>
               <button class= "btn btn-link" id="botao" @click=""> Roteiros Salvos</button>
              </RouterLink>
            </li>
            <!-- tag para divisao -->
            <li class="mt-3 text-center "><hr></li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.collapse.show {
  display: block;
}
.collapse {
  display: none;
}
.card-header button {
  font-style: none;
  color: black;
  font-weight: bold;
}
.title {
  background-color: #5f874f;
  padding: 10px;
  text-transform: uppercase;
  color: white;
}
.sub-title {
  text-align: left;
  margin-top: 2% !important;
  margin-bottom: 2% !important;
}
.link-header {
  padding: 10px;
  text-transform: uppercase;
  color: white;
  border-radius: 5px;
}
.arrow-icon {
  display: inline-block;
  width: 0;
  height: 0;
  border-style: solid;
  margin-right: 5px;
  vertical-align: middle;
}

.arrow-icon.up {
  border-width: 0 5px 5px 5px;
  border-color: transparent transparent #000 transparent;
}

.arrow-icon.down {
  border-width: 5px 5px 0 5px;
  border-color: #000 transparent transparent transparent;
}

.btn-text {
  flex-grow: 1;
}

.nav-scrollable-container {
  padding-bottom: 100px; /* Adjust the value as needed */
}
</style>