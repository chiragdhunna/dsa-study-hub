importScripts('./sql-asm.js');
const ready=Promise.all([initSqlJs(),import('./check.js'),import('./sql.js')]);
self.onmessage=async ({data:{index,source,starter}})=>{
  try{
    const [SQL,{check},{fixture,drills}]=await ready;
    if(starter){
      const {beginner}=await import('./sql-starters.js');
      const sample=beginner(index);
      self.postMessage(check(SQL,sample.fixture,sample.task,source));
    }else self.postMessage(check(SQL,fixture,drills[index],source));
  }catch(error){
    self.postMessage({error:error.message});
  }
};
