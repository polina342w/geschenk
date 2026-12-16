const page=document.querySelector('#vera-page'),loading=document.querySelector('#loading');
const escapeHTML=(value='')=>String(value).replace(/[&<>'"]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
async function load(){
  try{
    const response=await fetch('/api/content',{credentials:'same-origin'}),data=await response.json();
    if(!response.ok)throw new Error();
    const profile=data.profile;
    if(profile.username?.toLowerCase()!=='vera'){location.replace('/main.html');return}
    const name=profile.display_name||'Вера';
    document.querySelector('#patient-name').textContent=name;
    document.querySelector('#date-label').textContent=profile.birth_date_label||'С Новым годом!';
    if(profile.hero_text)document.querySelector('#hero-text').textContent=profile.hero_text;
    if(profile.letter_title)document.querySelector('#letter-title').textContent=profile.letter_title;
    if(profile.letter_body)document.querySelector('#letter-body').innerHTML=profile.letter_body.split(/\n\n+/).map(text=>`<p>${escapeHTML(text)}</p>`).join('');
    if(profile.signature)document.querySelector('#signature').textContent=profile.signature;
    if(profile.hero_image_url){const frame=document.querySelector('#photo-frame');frame.style.setProperty('--photo',`url("${profile.hero_image_url.replace(/["\\]/g,'')}")`);frame.classList.add('has-photo')}
    loading.hidden=true;page.hidden=false;makeSnow();
  }catch{location.replace('/main.html')}
}
function makeSnow(){const snow=document.querySelector('#snow');for(let i=0;i<42;i++){const flake=document.createElement('i');flake.style.setProperty('--x',`${Math.random()*100}vw`);flake.style.setProperty('--d',`${7+Math.random()*11}s`);flake.style.setProperty('--delay',`${-Math.random()*12}s`);flake.style.setProperty('--size',`${2+Math.random()*5}px`);snow.appendChild(flake)}}
document.querySelector('#logout').addEventListener('click',async()=>{await fetch('/api/logout',{method:'POST'}).catch(()=>{});location.assign('/main.html')});
load();
