import {split,combine} from 'shamir-secret-sharing'

function uint8ArrayToBase64(bytes){
    let binString = "";
    for (let i=0;i<bytes.length;i++){
        binString += String.fromCharCode(bytes[i]);
    }
    return btoa(binString);
}

export async function splitKey(recoveryKey,n,k){
    const encoder = new TextEncoder();
    const bytes = encoder.encode(recoveryKey);
    const parts = await split(bytes,n,k);

    const setId = crypto.randomUUID();
    return parts.map((parts)=>({
        app: 'lokr',
        setId,
        k,
        n,
        share: uint8ArrayToBase64(parts),
    }))
}

export async function combineShares(shareObjects){
    
    if(shareObjects.length==0){
        throw new Error('No shares provided!!');
    }

    const {setId,k} = shareObjects[0];   
    const isValidApp = shareObjects.every((share)=>share && share.app=='lokr');
    if (!isValidApp){
        throw new Error("Invalid Share: does not belong to lokr.")
    }

    const matchingSet = shareObjects.every((share)=>share.setId==setId && share.k==k);
    if(!matchingSet){
        throw new Error("Invalid Share: does not match the setId or belong to the different sets");
    }

    const uniqueShareStrings = Array.from(new Set(shareObjects.map((item)=>item.share)));

    if(uniqueShareStrings.length<k){
        throw new Error("atleast ${k} different shares are requried");
    }

    const shareBytes = uniqueShareStrings.slice(0,k).map((base64Str)=>{
        const binaryString = atob(base64Str);
        const bytes = new Uint8Array(binaryString.length);
        for (let i=0;i<binaryString.length;i++){
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes;
    })

    const reconstructedBytes = await combine(shareBytes);
    return new TextDecoder().decode(reconstructedBytes);
}

