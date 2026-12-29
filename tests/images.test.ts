import {it,expect} from 'vitest';
import sharp from 'sharp';
import {sanitiseImage} from '../apps/api/src/modules/attachments/images';
it('decodes actual raster format, re-encodes and strips metadata',async()=>{const input=await sharp({create:{width:16,height:12,channels:3,background:'#aabbcc'}}).jpeg().withMetadata().toBuffer();const result=await sanitiseImage(input);const meta=await sharp(result.data).metadata();expect(meta.format).toBe('webp');expect(meta.exif).toBeUndefined();expect(meta.width).toBe(16);});
it('rejects HTML, SVG and excessive dimensions despite supplied names',async()=>{await expect(sanitiseImage(Buffer.from('<html>bad</html>'))).rejects.toThrow();await expect(sanitiseImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>'))).rejects.toThrow();const huge=await sharp({create:{width:8001,height:1,channels:3,background:'#ffffff'}}).png().toBuffer();await expect(sanitiseImage(huge)).rejects.toThrow();});
