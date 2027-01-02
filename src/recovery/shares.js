import {split,combine} from 'shamir-secret-sharing'
function uint8ArrayToBase64(bytes){let b="";for(let i=0;i<bytes.length;i++)b+=String.fromCharCode(bytes[i]);return btoa(b);}

export async function splitKey(recoveryKey,n,k){

    const parts = await split(new TextEncoder().encode(recoveryKey),n,k);
    const setId = crypto.randomUUID();
    return parts.map((part)=>({app:'lokr',setId,k,n,share:uint8ArrayToBase64(part)}))
}
export async function combineShares(shareObjects){
    if(shareObjects.length==0){ 
        throw new Error('No shares provided!!');
     }
    const {setId,k} = shareObjects[0];
    if (!shareObjects.every((s)=>s && s.app=='lokr')) 
        throw new Error("Invalid Share: does not belong to lokr."
    )
    if (!shareObjects.every((s)=>s.setId==setId && s.k==k)) 
        throw new Error("Invalid Share: different sets"
    );
    const u = Array.from(new Set(shareObjects.map((i)=>i.share)));
    if(u.length<k){ throw new Error(`At least ${k} different shares are required`); }
    const bytes = u.slice(0,k).map((s)=>Uint8Array.from(atob(s),(c)=>c.charCodeAt(0)));
    return new TextDecoder().decode(await combine(bytes));
}
