import sharp from 'sharp';
import {HttpError} from '../../lib/errors.js';
export async function sanitiseImage(bytes:Buffer){
 if(bytes.length>5*1024*1024)throw new HttpError(413,'Images must be at most 5 MB');
 try{const image=sharp(bytes,{limitInputPixels:16000000,animated:false,failOn:'warning'});const meta=await image.metadata();if(!['jpeg','png','webp'].includes(meta.format??'')||!meta.width||!meta.height||meta.width>8000||meta.height>8000||(meta.pages??1)>1)throw new Error('Unsupported image');const {data,info}=await image.rotate().webp({quality:85}).toBuffer({resolveWithObject:true});return {data,width:info.width,height:info.height};}catch{throw new HttpError(400,'Use a valid single-frame JPEG, PNG or WebP image under 16 megapixels');}
}
