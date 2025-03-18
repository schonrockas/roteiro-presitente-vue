<template>
  <div class="error-container">
    <div class="error-card">
      <h1>Erro</h1>
      <div class="error-icon">
        <i class="fas fa-exclamation-triangle" />
      </div>
      <p>Ocorreu um erro ao processar sua solicitação.</p>
      <p>
        Por favor, tente novamente ou entre em contato com o suporte se o
        problema persistir.
      </p>
      <button
        class="btn btn-primary"
        @click="goHome"
      >
        Voltar para Página Inicial
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import {useRouter} from 'vue-router';

const router = useRouter();

const goHome = (): void => {
  router.push('/');
};
</script>

<style scoped>
.error-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
  padding: 2rem;
}

.error-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 2rem;
  text-align: center;
  max-width: 600px;
  width: 100%;
}

h1 {
  color: #dc3545;
  margin-bottom: 1.5rem;
}

.error-icon {
  font-size: 4rem;
  color: #dc3545;
  margin-bottom: 1.5rem;
}

p {
  margin-bottom: 1rem;
  color: #6c757d;
}

.btn {
  display: inline-block;
  font-weight: 500;
  color: #fff;
  background-color: #007bff;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 1.5rem;
  transition: background-color 0.2s;
}

.btn:hover {
  background-color: #0069d9;
}
</style>
