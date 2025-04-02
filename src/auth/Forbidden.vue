<template>
  <div class="forbidden-container">
    <div class="error-box">
      <div class="error-icon">
        <i class="bi bi-shield-lock-fill" />
      </div>
      <h1>Acesso não autorizado</h1>
      <p>
        Você não tem permissão para acessar o sistema, pois não possui perfis
        associados ao plenário e nem à comissão.
      </p>
      <p class="suggestion">
        Por favor, entre em contato com o administrador para solicitar acesso.
      </p>
    </div>
  </div>
</template>

<style scoped>
.forbidden-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  width: 100vw;
  background-color: #f8f9fa;
  margin: 0;
  padding: 0;
}

.error-box {
  background-color: white;
  padding: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  max-width: 600px;
  width: 90%;
  text-align: center;
  animation: fadeIn 0.5s ease-out;
  margin: auto;
}

.error-icon {
  font-size: 4rem;
  color: #dc3545;
  margin-bottom: 1.5rem;
}

h1 {
  font-size: 2rem;
  color: #212529;
  margin-bottom: 1.5rem;
  font-weight: 600;
}

p {
  font-size: 1.1rem;
  line-height: 1.6;
  color: #495057;
  margin-bottom: 1rem;
}

.suggestion {
  color: #6c757d;
  font-style: italic;
  margin-bottom: 2rem;
}

.home-button {
  background-color: #0d6efd;
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.home-button:hover {
  background-color: #0b5ed7;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .error-box {
    padding: 1.5rem;
  }

  h1 {
    font-size: 1.5rem;
  }

  p {
    font-size: 1rem;
  }

  .error-icon {
    font-size: 3rem;
  }
}
</style>
