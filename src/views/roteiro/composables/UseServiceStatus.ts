import {ref, onBeforeUnmount, onMounted, Ref} from 'vue';
import {isUnauthorized} from '@/plugins/axios';
import axios from 'axios';

export function useServiceStatus(): {
  isServiceDown: Ref<boolean>;
} {
  const isServiceDown = ref(false);
  let pingIntervalId: ReturnType<typeof setInterval>;

  const checkServiceStatus = async (): Promise<void> => {
    axios
      .get(`${import.meta.env.VITE_API_ROTEIRO_BACKEND}/actuator/health`)
      .then(({data}) => {
        if (data.status == 'UP' && data.components.db.status == 'UP') {
          isServiceDown.value = false;
        }
      })
      .catch((error) => {
        if (!isUnauthorized(error)) {
          isServiceDown.value = true;
        }
      });
  };

  onMounted(() => {
    checkServiceStatus();
    pingIntervalId = setInterval(checkServiceStatus, 10000);
  });

  onBeforeUnmount(() => {
    if (pingIntervalId) {
      clearInterval(pingIntervalId);
    }
  });

  return {
    isServiceDown,
  };
}
