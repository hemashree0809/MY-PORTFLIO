import {createClient} from '@supabase/supabase-js'
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY
export const sb=url&&key?createClient(url,key):null
export async function listItems(){
  if(!sb)return null
  const {data,error}=await sb.from('items').select('*').order('created_at',{ascending:false})
  return error?null:data
}
export async function uploadMedia(file){
  if(!file)return null
  const p=`${Date.now()}-${file.name.replace(/\W/g,'_')}`
  const {error:e}=await sb.storage.from('media').upload(p,file)
  if(e)throw e
  return sb.storage.from('media').getPublicUrl(p).data.publicUrl
}
export async function addItem(it,file){
  const image_url=file?await uploadMedia(file):(it.image_url||null)
  const {error}=await sb.from('items').insert({...it,image_url})
  if(error)throw error
}
export async function updateItem(id,it,file){
  const payload={...it}
  if(file){payload.image_url=await uploadMedia(file)}
  const {error}=await sb.from('items').update(payload).eq('id',id)
  if(error)throw error
}
export const delItem=async id=>{const {error}=await sb.from('items').delete().eq('id',id);if(error)throw error}
