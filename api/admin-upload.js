import {put} from '@vercel/blob';
import {readAdminSession} from './_admin.js';
import {privateBlobOptions} from './_blob.js';
import {database} from './_profile.js';
import {profileMediaPrefix} from './_profile-media.js';

const allowedTypes=new Set(['image/jpeg','image/png','image/webp','image/avif']);
export default async function handler(request,response){
  if(request.method!=='POST')return response.status(405).json({error:'Methode nicht erlaubt.'});
  if(!await readAdminSession(request))return response.status(401).json({error:'Admin-Anmeldung erforderlich.'});
  const userId=Number(request.body?.userId),contentType=String(request.body?.contentType||'').toLowerCase(),base64=String(request.body?.base64||''),originalName=String(request.body?.filename||'foto');
  if(!Number.isInteger(userId)||!allowedTypes.has(contentType)||!base64)return response.status(400).json({error:'Bitte ein JPG-, PNG-, WebP- oder AVIF-Bild auswählen.'});
  let bytes;try{bytes=Buffer.from(base64,'base64')}catch{return response.status(400).json({error:'Das Bild konnte nicht gelesen werden.'})}
  if(!bytes.length||bytes.length>2_700_000)return response.status(413).json({error:'Das optimierte Bild ist noch zu groß. Bitte ein kleineres Bild auswählen.'});
  try{
    const sql=database(),users=await sql`SELECT id,username FROM users WHERE id=${userId} LIMIT 1`,user=users[0];
    if(!user)return response.status(404).json({error:'Profil nicht gefunden.'});
    const extension=contentType==='image/jpeg'?'jpg':contentType.slice(6),stem=originalName.replace(/\.[^.]+$/,'').normalize('NFKD').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||'foto';
    const pathname=`${profileMediaPrefix(user)}${Date.now()}-${stem}.${extension}`;
    const blob=await put(pathname,bytes,privateBlobOptions({access:'private',contentType,addRandomSuffix:true}));
    return response.status(201).json({ok:true,pathname:blob.pathname});
  }catch(error){console.error(error);return response.status(500).json({error:'Das Bild konnte nicht hochgeladen werden.'})}
}
