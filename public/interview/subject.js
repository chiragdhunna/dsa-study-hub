export function subject(name,intro,sources,content){
  const items=content.trim().split('\n').map(line=>{
    const [topic,question,answer,example,qa,steps]=line.trim().split('|');
    const [follow,explanation]=qa.split('~');
    return {topic,question,answer,example,follow,explanation,flow:steps?.split('>')};
  });
  return {name,intro,sources,items};
}
