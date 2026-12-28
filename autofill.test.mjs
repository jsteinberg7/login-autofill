// Exercise the actual read-only probe shipped in the local Codex skill.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import test from 'node:test'
const skill=readFileSync(new URL('./SKILL.md',import.meta.url),'utf8')
const code=skill.split('```js\n')[1].split('```')[0]
const origin='https://example.invalid'
function fixture(){
  const page={}; page.top=page
  const element=()=>({
    getClientRects:()=>[{}],closest:()=>null,
    hasAttribute:()=>false,autocomplete:'',
    get value(){throw Error('credential read')},
    set value(_){throw Error('field mutated')},
    matches(selector){assert.equal(selector,':autofill');return !!this.filled}
  })
  const form={hasAttribute:k=>k==='method',action:origin,method:'post',querySelector:()=>null}
  Object.setPrototypeOf(form,element())
  const user=element(),pw=element()
  Object.assign(user,{type:'email',form,filled:true})
  Object.assign(pw,{type:'password',form,filled:true})
  form.elements=[user,pw]
  const env={window:page,location:new URL(origin),URL,CSS:{supports:()=>true},
    getComputedStyle:e=>({visibility:'visible',opacity:e.opacity??'1'}),
    document:{querySelectorAll:s=>{assert.equal(s,'input');return form.elements}}}
  const probe=runInNewContext(code+'\nloginStatus',env)
  return {user,pw,form,env,check:()=>probe({playwright:{evaluate:(fn,arg)=>fn(arg)}},origin)}
}
for(const [name,change,expected] of [
  ['browser filled both',()=>{},'both-autofilled'],
  ['password only',({user})=>user.filled=false,'password-autofilled'],
  ['missing indicator',({pw})=>pw.filled=false,'try-native-picker'],
  ['username first',({pw})=>pw.getClientRects=()=>[],'no-visible-password'],
  ['transparent parent',({pw})=>pw.parentElement={opacity:'0'},'no-visible-password'],
  ['wrong origin',({env})=>env.location=new URL('https://example.invalid.evil.invalid'),'wrong-origin'],
  ['iframe',({env})=>env.window.top={},'wrong-origin'],
  ['reset',({pw})=>pw.autocomplete='new-password','review-form'],
  ['multiple passwords',({form,pw})=>form.elements.push(pw),'review-form'],
  ['offsite action',({form})=>form.action='https://other.invalid','review-form'],
  ['overridden submit',({user})=>user.hasAttribute=k=>k==='formaction','review-form'],
  ['implicit GET',({form})=>form.hasAttribute=()=>false,'both-autofilled-review-submit'],
  ['explicit GET',({form})=>{form.hasAttribute=()=>true;form.method='get'},'review-form'],
  ['unsupported indicator',({env})=>env.CSS.supports=()=>false,'unknown']
])test(name,()=>{const f=fixture();change(f);assert.equal(f.check(),expected)})
