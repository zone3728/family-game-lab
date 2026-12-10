/* Shared family authentication; never stores a password. */
(()=>{
'use strict';
const config=Object.freeze({url:'https://srbrtijpudxznkfyntge.supabase.co',key:'sb_publishable_vFsXpBxvsYGQcnwbZivN7g_3Cc6ZN2h'});
const roles=Object.freeze({dad:'아빠',mom:'엄마',p1:'형',p2:'동생'});
const key='family-game-lab.auth.v1';
let current=null, refresh=null, generation=0;
function cached(){try{const a=JSON.parse(sessionStorage.getItem(key)||'null');return a&&typeof a.access_token==='string'&&typeof a.refresh_token==='string'&&a.user?.id?a:null}catch{return null}}
function store(a){current=a;try{if(a)sessionStorage.setItem(key,JSON.stringify(a));else sessionStorage.removeItem(key)}catch{}}
async function request(path,body,token,method='POST'){const headers={apikey:config.key,'Content-Type':'application/json'};if(token)headers.Authorization='Bearer '+token;const r=await fetch(config.url+path,{method,headers,cache:'no-store',...(body===undefined?{}:{body:JSON.stringify(body)})});const d=await r.json().catch(()=>null);if(!r.ok){const e=Error(r.status===429?'로그인 시도가 너무 많습니다. 잠시 후 다시 시도하세요.':r.status===401||r.status===400?'계정 또는 인증 정보를 확인하세요.':'서버 연결 오류');e.status=r.status;throw e}return d}
function normalized(a){if(!a?.access_token||!a?.refresh_token||!a?.user?.id)throw Error('인증 정보 오류');return {...a,expires_at:a.expires_at||Math.floor(Date.now()/1000)+(a.expires_in||3600)}}
async function token(){const a=current||cached();if(!a)throw Error('로그인이 필요합니다.');if(a.expires_at*1000>Date.now()+60000){current=a;return a.access_token}if(!refresh){const g=generation;refresh=(async()=>{try{const n=normalized(await request('/auth/v1/token?grant_type=refresh_token',{refresh_token:a.refresh_token}));if(g!==generation)throw Error('세션 변경됨');store(n);return n.access_token}catch(e){if(g===generation&&(e.status===400||e.status===401))store(null);throw e}finally{refresh=null}})()}return refresh}
async function member(expected){const t=await token();const m=await request('/rest/v1/block_members?select=user_id,player',undefined,t,'GET');if(!Array.isArray(m)||m.length!==1||!roles[m[0].player]||m[0].user_id!==current.user.id||(expected&&m[0].player!==expected)){throw Error('관리자가 승인한 가족 계정이 아닙니다.')}return m[0]}
async function logout(){const a=current||cached();generation++;store(null);if(a?.access_token)try{await request('/auth/v1/logout?scope=local',{},a.access_token)}catch{}}
async function login(role,password){if(!Object.hasOwn(roles,role)||typeof password!=='string'||!password)throw Error('계정과 비밀번호를 입력하세요.');await logout();const g=generation;const a=normalized(await request('/auth/v1/token?grant_type=password',{email:role+'@family-game-lab.example.com',password}));if(g!==generation)throw Error('로그인 취소됨');store(a);try{return await member(role)}catch(e){await logout();throw e}}
async function restore(){if(!cached()&&!current)return null;try{return await member()}catch(e){if(e.status===400||e.status===401||!e.status&&e.message==='관리자가 승인한 가족 계정이 아닙니다.')await logout();throw e}}
window.FamilyAuth=Object.freeze({roles,config,login,restore,token,logout,hasSession:()=>!!(current||cached())});
})();