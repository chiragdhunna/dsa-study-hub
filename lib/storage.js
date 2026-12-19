import { get, put, BlobPreconditionFailedError } from '@vercel/blob';

export const storage = {
  async read(key) {
    const result = await get('study/v1/' + key + '.json', {access:'private', useCache:false});
    if (!result) return null;
    return {etag:result.blob.etag, value:await new Response(result.stream).json()};
  },
  async write(key,value,etag) {
    try {
      await put('study/v1/' + key + '.json', JSON.stringify(value), {
        access:'private',contentType:'application/json',addRandomSuffix:false,
        allowOverwrite:Boolean(etag), ...(etag ? {ifMatch:etag} : {})
      });
      return true;
    } catch(error) {
      if (error instanceof BlobPreconditionFailedError || /already exists/i.test(error.message)) return false;
      throw error;
    }
  }
};

