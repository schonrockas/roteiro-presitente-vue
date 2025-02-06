<template>
  <div class="button-container">
    <button class="custom-button">
      <span>{{ label }}</span>         
    </button>
  </div>
</template>
  
  <script setup lang="ts">
  defineProps({
    label: {
      type: String,
      required: true,
    }
  });
  </script>
  
  <style scoped>
  .button-container {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
  }
  
  .custom-button {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    padding: 12px 16px;
    border: 1px solid #ddd;
    border-left: 4px solid #507c3f; /* Verde na lateral */
    background-color: #fff;
    font-size: 1rem;
    font-weight: bold;
    color: #000;
    cursor: pointer;
    border-radius: 4px;
    text-align: left;
    transition: background-color 0.3s ease, box-shadow 0.3s ease;
  }
  
  .custom-button:hover {
    background-color: #f8f9fa;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  </style>
  