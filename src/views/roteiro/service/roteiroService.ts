import axios from "@/plugins/axios";

export default {
    async getRoteirosSalvos(date: string, apelido: string) {
        return new Promise((resolve, reject) => {
          axios.get(`/v1/roteiros?datRoteiro=${date}&apelido=${apelido}`)
            .then(({data}) => {
              resolve(data);
            }).catch((error) => {
              if(error.response.status === 404){
                resolve([]);
              }
              reject(error);
            })
        });
      },
    
      async duplicarRoteiro(codRoteiroPresidente: number) {
        return new Promise((resolve, reject) => {
          axios.post(`/v1/roteiros/${codRoteiroPresidente}/duplicar`)
            .then(({data}) => {
              resolve(data);
            }).catch((error) => {
             
              reject(error);
            })
        });
      },
    
       excluirRoteiro(codRoteiroPresidente: number) {
          return new Promise((resolve, reject) => {
            axios.delete(`/v1/roteiros/${codRoteiroPresidente}`)
            .then(({data}) => {
              resolve(data);
            }).catch((error) => {
              reject(error);
            }) 
          }); 
          
         
      }
}