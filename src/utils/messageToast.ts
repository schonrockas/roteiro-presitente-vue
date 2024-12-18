import {useToast} from 'bootstrap-vue-next';

export function useCustomToast(): {
  showSuccess: (mensagem: string) => void;
  showError: (message: string) => void;
} {
  const {show} = useToast();

  const showSuccess = (mensagem: string): void => {
    show?.({
      props: {
        title: 'Sucesso',
        variant: 'success',
        pos: 'middle-center',
        body: mensagem,
        toastClass: 'custom-toast',
      },
    });
  };

  const showError = (message: string): void => {
    show?.({
      props: {
        title: 'Atenção',
        variant: 'danger',
        body: message,
        solid: true,
        pos: 'middle-center',
        toastClass: 'custom-toast',
      },
    });
  };

  return {
    showSuccess,
    showError,
  };
}
