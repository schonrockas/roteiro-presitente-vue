import { useToast } from "bootstrap-vue-next";

export function useCustomToast() {
  const { show } = useToast();
   
  const showSuccess = (mensagem: string) => {
    show?.({
      props: {
        title: 'Sucesso',
        variant: 'success',
        pos: 'middle-center',
        body: mensagem,
        toastClass: 'custom-toast'
      }
    })
  }

  const showError = (message: string) => {
    show?.({
      props: {
        title: 'Atenção',
        variant: 'danger',
        body: message,
        solid: true,
        pos: 'middle-center',
        toastClass: 'custom-toast'
      }
    });
  };
  

  return {
    showSuccess,
    showError
  };
  
}
