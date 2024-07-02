import { config } from "./config";

export default {

   async getPdfBase(data: object)
   {
     var tstString = JSON.stringify(data);
     const configHeader = {
       method: 'POST',
       headers: {
        "Content-Type": "application/json",
        "Content-Security-Policy": "upgrade-insecure-requests"
       },
       body: JSON.stringify(data),
       
     };
     return this.getPdfBase64(config.api_manipular_pdf, configHeader)
   },
 
   async getPdfBase64(url: string, init?: RequestInit): Promise<string> {
     const response = await fetch(url, init)
       .then((response) => {
         if (!response.ok) {
           const message = `An error has occured: ${response.status}`;
           throw new Error(message);
         }
         return response.text();
       })
       .then((data) => {
         return data;
       });
       return response;
   }
}
