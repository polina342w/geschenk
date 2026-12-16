import {readAdminSession} from './_admin.js';
import {database} from './_profile.js';

const clean=(value,max)=>String(value||'').trim().slice(0,max);
function defaultsFor(username,displayName){
  if(username==='mama')return{birthDateLabel:'С Новым годом!',heroText:'Пусть новый год будет тёплым, уютным и наполненным маленькими чудесами — как дом, в котором мурлычет любимый кот.',letterTitle:'Мамочка, с Новым годом!',letterBody:'Пусть в новом году у тебя будет как можно больше спокойных дней, добрых новостей и поводов улыбаться. Желаю тебе здоровья, лёгкости, вдохновения и исполнения самых тёплых желаний.\n\nСпасибо за твою заботу, терпение и любовь. Пусть дома всегда будет уютно, на сердце — спокойно, а рядом будут те, кто любит тебя всем сердцем.',signature:'С любовью'};
  if(username==='tim-newyear')return{birthDateLabel:'Frohes neues Jahr!',heroText:'Auf ein neues Jahr voller Liebe, gemeinsamer Abenteuer und ganz vieler kleiner Momente, die sich wie Zuhause anfühlen.',letterTitle:'Mein Schatz,',letterBody:'mit dir fühlt sich selbst ein ganz normaler Tag besonders an. Danke, dass du mich zum Lachen bringst, mir Halt gibst und mein Lieblingsmensch bist.\n\nFür das neue Jahr wünsche ich uns noch mehr gemeinsame Erinnerungen, spontane Abenteuer, ruhige Abende und ganz viel Liebe. Egal, was kommt: Ich freue mich darauf, es mit dir zu erleben.',signature:'Deine Angel'};
  if(username==='nastya')return{birthDateLabel:'С Новым годом!',heroText:'Пусть новый год принесёт много ярких впечатлений, уверенности, удачи и прекрасных дней.',letterTitle:'Настя, с Новым годом!',letterBody:'Желаю тебе в новом году здоровья, хорошего настроения, интересных событий и исполнения желаний. Пусть каждый месяц приносит что-то приятное, а рядом будут хорошие люди.\n\nПусть будет больше поводов улыбаться, больше времени на любимые занятия и, конечно, побольше встреч с прекрасными лошадьми.',signature:'С наилучшими пожеланиями'};
  if(username==='lesha')return{birthDateLabel:'С Новым годом!',heroText:'Пусть в новом году всё складывается ровно: стены, планы и настроение. А ремонт наконец начнёт приближаться к слову «готово».',letterTitle:'Лёша, с Новым годом!',letterBody:'Желаю тебе в новом году здоровья, сил, удачи и отличного настроения. Пусть планы уверенно превращаются в результат, а каждый день приносит что-то хорошее.\n\nИ отдельное пожелание по главному проекту года: чтобы стены были ровными, инструменты не терялись, доставка приезжала вовремя, а фраза «осталось совсем немного» однажды оказалась правдой.',signature:'С наилучшими пожеланиями'};
  if(username==='papa')return{birthDateLabel:'С Новым годом!',heroText:'Пусть новый год принесёт тебе здоровье, спокойствие и много хороших моментов. И, пожалуйста, никогда не забывай: я тебя люблю.',letterTitle:'Папа, с Новым годом!',letterBody:'Спасибо тебе за поддержку, за твои советы и за ощущение, что рядом всегда есть человек, на которого можно положиться. Я не всегда говорю об этом вслух, но очень ценю всё, что ты для меня делаешь.\n\nВ новом году я желаю тебе крепкого здоровья, сил, спокойствия и больше времени для себя. И что бы ни происходило, не забывай: твоя дочь тебя любит.',signature:'Твоя дочь'};
  if(username==='babushka')return{birthDateLabel:'С Новым годом!',heroText:'Пусть новый год подарит тебе здоровье, спокойствие, красивые путешествия и много счастливых дней. И где бы мы ни были, не забывай: я тебя люблю.',letterTitle:'Любимая бабушка,',letterBody:'Спасибо тебе за твоё тепло, заботу и за все воспоминания, которые я бережно храню. Рядом с тобой всегда особенно уютно, а твоя любовь остаётся со мной даже на большом расстоянии.\n\nЯ желаю тебе крепкого здоровья, лёгкости, радости и ещё много прекрасных путешествий. Пусть впереди будут новые берега, тихие прогулки у воды, солнечный Комо и, конечно, маленькая Ева рядом. Не забывай, что я очень тебя люблю.',signature:'Твоя внучка'};
  return{birthDateLabel:'С Новым годом!',heroText:'Пусть новый год принесёт спокойствие, вдохновение и множество счастливых моментов.',letterTitle:`Дорогая ${displayName},`,letterBody:'Здесь будет твоё личное новогоднее поздравление. Этот текст можно в любое время изменить в отдельном кабинете управления.',signature:'от всего сердца'};
}

export default async function handler(request,response){
  if(request.method!=='POST')return response.status(405).json({error:'Methode nicht erlaubt.'});
  if(!await readAdminSession(request))return response.status(401).json({error:'Admin-Anmeldung erforderlich.'});
  const action=String(request.body?.action||'update');
  try{
    const sql=database();
    if(action==='create'){
      const username=clean(request.body?.username,50).toLowerCase(),displayName=clean(request.body?.display_name,100),password=String(request.body?.password||'');
      if(!/^[a-z0-9_-]{2,50}$/.test(username)||!displayName||password.length<4||password.length>200)return response.status(400).json({error:'Name, Kennung oder Passwort ist ungültig.'});
      const defaults=defaultsFor(username,displayName);
      const created=await sql`WITH new_user AS (INSERT INTO users (username,display_name,password_hash) VALUES (${username},${displayName},crypt(${password},gen_salt('bf'))) RETURNING id) INSERT INTO profiles (user_id,display_name,birth_date_label,hero_text,letter_title,letter_body,signature,hero_image_url) SELECT id,${displayName},${defaults.birthDateLabel},${defaults.heroText},${defaults.letterTitle},${defaults.letterBody},${defaults.signature},'' FROM new_user RETURNING user_id`;
      return response.status(201).json({ok:true,userId:created[0]?.user_id});
    }
    const userId=Number(request.body?.userId),displayName=clean(request.body?.display_name,100),birthDateLabel=clean(request.body?.birth_date_label,120),heroText=clean(request.body?.hero_text,1000),letterTitle=clean(request.body?.letter_title,220),letterBody=clean(request.body?.letter_body,8000),signature=clean(request.body?.signature,160),password=String(request.body?.password||'');
    if(!Number.isInteger(userId)||!displayName)return response.status(400).json({error:'Profil ist ungültig.'});
    if(password&&(password.length<4||password.length>200))return response.status(400).json({error:'Das neue Passwort muss mindestens 4 Zeichen haben.'});
    const updated=await sql`UPDATE profiles SET display_name=${displayName},birth_date_label=${birthDateLabel},hero_text=${heroText},letter_title=${letterTitle},letter_body=${letterBody},signature=${signature} WHERE user_id=${userId} RETURNING user_id`;
    if(!updated[0])return response.status(404).json({error:'Profil nicht gefunden.'});
    await sql`UPDATE users SET display_name=${displayName} WHERE id=${userId}`;
    if(password)await sql`UPDATE users SET password_hash=crypt(${password},gen_salt('bf')) WHERE id=${userId}`;
    return response.status(200).json({ok:true});
  }catch(error){console.error(error);if(error?.code==='23505')return response.status(409).json({error:'Diese Kennung gibt es bereits.'});return response.status(500).json({error:'Profil konnte nicht gespeichert werden.'})}
}
