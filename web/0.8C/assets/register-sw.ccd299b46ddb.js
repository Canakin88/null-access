// Web edition only. Local HTML downloads have no service-worker dependency.
if('serviceWorker' in navigator && window.isSecureContext) {
 navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{ /* online game remains playable if registration fails */ });
}
