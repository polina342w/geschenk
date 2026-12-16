export function profileMediaPrefix(user){
  const username=String(user?.username||'profile').toLowerCase().replace(/[^a-z0-9_-]/g,'-').replace(/-+/g,'-').slice(0,40)||'profile';
  return `profiles/${Number(user?.id)}-${username}/`;
}

export function profileOwnsPath(user,pathname,{allowLegacy=false}={}){
  const path=String(pathname||'');
  return path.startsWith(profileMediaPrefix(user))||(allowLegacy&&!path.startsWith('profiles/'));
}
