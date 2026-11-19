import { describe,expect,it } from 'vitest';
import { audioNameSchema,badgeForRoles,ownedPath,postSchema } from '@/lib/community-schemas';
describe('Community Rules',()=>{
 it('gives the verified badge only to verified roles',()=>{expect(badgeForRoles(['verified'])).toBe('Verified');expect(badgeForRoles([])).toBe('User');});
 it('allows posts made only of media',()=>{expect(postSchema.safeParse({title:'Clip',body:'',code:'',media:[{path:'u/a.mp4',type:'video',name:'a.mp4'}]}).success).toBe(true);});
 it('rejects files from another account',()=>{expect(ownedPath('other/a.mp3','me')).toBe(false);expect(ownedPath('me/a.mp3','me')).toBe(true);});
 it('requires a named saved audio',()=>{expect(audioNameSchema.safeParse(' ').success).toBe(false);});
});
