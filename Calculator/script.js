'use strict';
const resultEl=document.getElementById('result'), expressionEl=document.getElementById('expression'), historyList=document.getElementById('history-list');
const symbols={'+':'+','-':'−','*':'×','/':'÷'};
let tokens=[], current='0', entering=false, completed=false, equation='', error=false, history=[];
function fmt(n){if(!Number.isFinite(n))throw Error('Math error'); if(Object.is(n,-0))return '0'; return String(Number(n.toPrecision(12)));}
function reset(){tokens=[];current='0';entering=false;completed=false;equation='';error=false;}
function displayTokens(list){return list.map(t=>typeof t==='number'?fmt(t):symbols[t]).join(' ');}
function render(){
 expressionEl.textContent=error?'Try a different calculation':completed?equation:tokens.length?displayTokens(tokens)+(entering?' '+current:''):'Ready to calculate ♡';
 resultEl.textContent=current;
 resultEl.classList.toggle('small',current.length>10&&current.length<=15);resultEl.classList.toggle('tiny',current.length>15);
 document.querySelectorAll('.operator').forEach(k=>k.classList.toggle('active',!entering&&!completed&&tokens[tokens.length-1]===k.dataset.key));
}
function calculate(list){
 if(!list.length) return 0;
 let stack=[list[0]];
 for(let i=1;i<list.length;i+=2){let op=list[i], next=list[i+1]; if(typeof next!=='number')throw Error('Incomplete calculation'); if(op==='*'||op==='/'){const a=stack.pop(); if(op==='/'&&next===0)throw Error('Cannot divide by zero'); stack.push(op==='*'?a*next:a/next)} else stack.push(op,next);}
 let total=stack[0];
 for(let i=1;i<stack.length;i+=2)total=stack[i]==='+'?total+stack[i+1]:total-stack[i+1];
 return Number(fmt(total));
}
function addHistory(exp,value){history.unshift({exp,value});history=history.slice(0,8);try{localStorage.setItem('sugar-sum-history',JSON.stringify(history))}catch{}renderHistory();}
function renderHistory(){
 historyList.replaceChildren();
 if(!history.length){let empty=document.createElement('div');empty.className='empty';empty.innerHTML='<span aria-hidden="true">✿</span><p>Your calculations will bloom here.</p>';historyList.append(empty);return;}
 history.forEach(item=>{const button=document.createElement('button');button.className='history-item';button.title='Use this result';const exp=document.createElement('span'), val=document.createElement('strong');exp.textContent=item.exp;val.textContent='= '+item.value;button.append(exp,val);button.addEventListener('click',()=>{reset();current=item.value;completed=true;equation=item.exp+' =';render()});historyList.append(button);});
}
function sparkle(button){
 if(!button||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const rect=button.getBoundingClientRect(), layer=document.getElementById('sparkles');
 for(let i=0;i<9;i++){let s=document.createElement('span');s.className='spark';s.textContent=['♡','✿','✧'][i%3];s.style.left=rect.left+rect.width/2+'px';s.style.top=rect.top+rect.height/2+'px';s.style.setProperty('--size',(13+Math.random()*11)+'px');s.style.setProperty('--x',(Math.cos(i/9*6.283)*70)+'px');s.style.setProperty('--y',(Math.sin(i/9*6.283)*70)+'px');s.style.setProperty('--rotation',(Math.random()*180-90)+'deg');layer.append(s);s.addEventListener('animationend',()=>s.remove());}
}
function input(key,button){
 try{
 if(key==='clear'){reset();render();return;}
 if(error){reset();if(key==='='||key==='backspace'){render();return;}}
 if(/^[0-9.]$/.test(key)){
 if(completed)reset();
 if(!entering||current.includes('e')){current='0';entering=true;}
 if(key==='.'&&!current.includes('.'))current+='.';
 else if(key!=='.'&&current.replace(/[^0-9]/g,'').length<12)current=current==='0'?key:current==='-0'?'-'+key:current+key;
 }else if(key==='sign'){
 if(completed){tokens=[];completed=false;equation=''}
 if(!entering&&tokens.length)current='0';
 current=current.startsWith('-')?current.slice(1):'-'+current;entering=true;
 }else if(key==='%'){
 if(completed){tokens=[];completed=false;equation=''}
 if(!entering&&tokens.length)current='0';
 current=fmt(Number(current)/100);entering=true;
 }else if(key==='backspace'){
 if(completed){tokens=[];completed=false;equation='';entering=true}
 if(entering){current=current.includes('e')?'0':current.slice(0,-1);if(!current||current==='-')current='0';}
 }else if(Object.hasOwn(symbols,key)){
 if(completed){tokens=[];completed=false;equation='';entering=true;}
 if(entering||!tokens.length){tokens.push(Number(current));tokens.push(key);entering=false;}
 else tokens[tokens.length-1]=key;
 }else if(key==='='){
 if(completed){render();return}
 if(tokens.length){if(!entering){render();return;}const list=[...tokens,Number(current)];const exp=displayTokens(list);current=fmt(calculate(list));equation=exp+' =';addHistory(exp,current);sparkle(button||document.querySelector('.equals'));tokens=[];entering=false;completed=true;}
 }
 }catch(e){current='Error';error=true;tokens=[];entering=false;completed=false;equation='';}
 render();
}
document.querySelectorAll('.key').forEach(button=>button.addEventListener('click',()=>input(button.dataset.key,button)));
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 if(e.key===' '&&e.target.closest?.('button'))return;
 if(e.key==='Enter'&&e.target.closest?.('button:not(.key)'))return;
 let key=e.key;
 if(key==='Enter')key='=';else if(key==='Backspace')key='backspace';else if(key==='Escape'||key==='Delete')key='clear';
 if(/^[0-9.+*/%=-]$/.test(key)||key==='backspace'||key==='clear'){
 e.preventDefault();const button=[...document.querySelectorAll('.key')].find(b=>b.dataset.key===key);
 if(button){button.classList.add('pressed');setTimeout(()=>button.classList.remove('pressed'),100);}input(key,button);
 }
});
document.querySelectorAll('.swatch').forEach(button=>button.addEventListener('click',()=>{
 const theme=button.dataset.theme;document.body.dataset.theme=theme;
 document.querySelectorAll('.swatch').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 try{localStorage.setItem('sugar-sum-theme',theme)}catch{}
}));
document.getElementById('clear-history').addEventListener('click',()=>{history=[];try{localStorage.removeItem('sugar-sum-history')}catch{}renderHistory()});
try{const savedHistory=JSON.parse(localStorage.getItem('sugar-sum-history')||'[]');if(Array.isArray(savedHistory))history=savedHistory.filter(x=>typeof x.exp==='string'&&typeof x.value==='string'&&Number.isFinite(Number(x.value))).slice(0,8);const savedTheme=localStorage.getItem('sugar-sum-theme');if(['strawberry','lavender','matcha'].includes(savedTheme)){document.body.dataset.theme=savedTheme;document.querySelectorAll('.swatch').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===savedTheme)));}}catch{}
renderHistory();render();
