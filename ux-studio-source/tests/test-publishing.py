"""Permission, stale-write and actual static publication regression checks."""
from pathlib import Path
import copy, importlib.util, json, os, subprocess, sys, tempfile, unittest
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('gallery_settings',ROOT/'scripts/gallery-settings.py')
settings=importlib.util.module_from_spec(spec);spec.loader.exec_module(settings)
KNOWN={p['id'] for p in json.loads((ROOT/'src/catalogue.json').read_text())}
CURRENT=json.loads((ROOT/'data/gallery-settings.json').read_text())

def event(visible=None,revision=None):
    request={'version':1,'baseRevision':CURRENT['revision'] if revision is None else revision,'visible':list(KNOWN) if visible is None else visible}
    return {'action':'opened','sender':{'id':settings.OWNER_ID},'issue':{'number':123,'state':'open','title':settings.TITLE,'user':{'id':settings.OWNER_ID},'body':'<!-- ux-gallery-request-v1 -->\n```json\n'+json.dumps(request)+'\n```'}}

def parse(e,actor='rnwhitehead80',repository=settings.REPOSITORY):
    return settings.parse_request(e,CURRENT,KNOWN,repository,actor)

class Publishing(unittest.TestCase):
    def test_owner_can_hide_all_and_restore(self):
        hidden=parse(event([]));self.assertEqual(hidden['visible'],[])
        self.assertEqual(hidden['revision'],CURRENT['revision']+1)
        self.assertEqual(set(parse(event())['visible']),KNOWN)
    def test_non_owner_rejected_even_when_author_spoofed(self):
        for field in ('sender','author','actor','repository'):
            e=event();actor='rnwhitehead80';repo=settings.REPOSITORY
            if field=='sender':e['sender']['id']=123
            elif field=='author':e['issue']['user']['id']=123
            elif field=='actor':actor='someone-else'
            else:repo='someone-else/fork'
            with self.subTest(field=field),self.assertRaises(ValueError):parse(e,actor,repo)
    def test_stale_request_rejected(self):
        with self.assertRaises(ValueError):parse(event([],CURRENT['revision']-1))
    def test_invalid_duplicate_and_private_ids_rejected(self):
        for ids in [['../admin'],['sierra-audit'],['product-load-test'],[next(iter(KNOWN),'unknown')]*2,[True],{}]:
            with self.subTest(ids=ids),self.assertRaises(ValueError):parse(event(ids))
    def test_malformed_or_extra_payload_rejected(self):
        for body in ['not JSON','<!-- ux-gallery-request-v1 -->\n```json\n{}\n```',event()['issue']['body']*2]:
            e=event();e['issue']['body']=body
            with self.subTest(body=body[:20]),self.assertRaises((ValueError,TypeError)):parse(e)
    @unittest.skipUnless(KNOWN,'No active prototypes to retire')
    def test_retirement_requires_current_archive_then_removes_source_and_route(self):
        import shutil
        with tempfile.TemporaryDirectory() as td:
            root=Path(td)/'source';shutil.copytree(ROOT,root)
            (root/'data/archive-manifest.json').unlink(missing_ok=True)
            options=json.loads((root/'src/catalogue.json').read_text());chosen=next((p for p in options if p['id']=='guide-bras'),options[0])
            with self.assertRaises(ValueError):settings.retire_prototypes(root,[chosen['id']])
            self.assertIn(chosen['id'],{p['id'] for p in json.loads((root/'src/catalogue.json').read_text())})
            spec=importlib.util.spec_from_file_location('archives',root/'scripts/prototype-archives.py');archive=importlib.util.module_from_spec(spec);spec.loader.exec_module(archive)
            receipts={p['id']:{'savedInChatGPT':True,'fingerprint':archive.fingerprint(root,p),'archiveSha256':'a'*64} for p in options}
            (root/'data/archive-manifest.json').write_text(json.dumps({'prototypes':receipts}))
            # A modified source cannot be retired against the old archive.
            asset=root/'assets/size-guide-tray.js';old=asset.read_text();asset.write_text(old+'\n// changed')
            with self.assertRaises(ValueError):settings.retire_prototypes(root,[chosen['id']])
            asset.write_text(old);settings.retire_prototypes(root,[chosen['id']])
            remaining=json.loads((root/'src/catalogue.json').read_text());self.assertNotIn(chosen['id'],{p['id'] for p in remaining})
            for p in remaining:self.assertTrue(archive.verified(root,p),'Unchanged archive must remain valid: '+p['id'])
            config=json.loads((root/'data/gallery-settings.json').read_text());config['visible']=[id for id in config['visible'] if id!=chosen['id']];(root/'data/gallery-settings.json').write_text(json.dumps(config))
            subprocess.run([sys.executable,str(root/'scripts/build-pages.py'),'--output','../site','--base-path','schoolwear-quickshop/ux-studio'],check=True,stdout=subprocess.DEVNULL)
            self.assertFalse((Path(td)/'site'/chosen['path'].strip('/')/'index.html').exists())
            if chosen['id']=='guide-bras':self.assertFalse((root/'assets/guide-606139.jpg').exists())
            self.assertEqual(json.loads((Path(td)/'site/data/retired-prototypes.json').read_text())['items'][0]['id'],chosen['id'])

    @unittest.skipUnless(KNOWN,'No active prototypes to select')
    def test_gallery_visibility_preserves_all_direct_share_links(self):
        # Use the real builder with a temporary copy of public sources, never production files.
        import shutil
        with tempfile.TemporaryDirectory() as td:
            r=Path(td)/'source';r.mkdir()
            for name in ['src','data','scripts','assets']:shutil.copytree(ROOT/name,r/name)
            config=json.loads((r/'data/gallery-settings.json').read_text())
            chosen=json.loads((r/'src/catalogue.json').read_text())[0]
            for visible in [[chosen['id']],[],CURRENT['visible']]:
                config['visible']=visible;(r/'data/gallery-settings.json').write_text(json.dumps(config))
                subprocess.run([sys.executable,str(r/'scripts/build-pages.py'),'--output','../site','--base-path','schoolwear-quickshop/ux-studio'],check=True,stdout=subprocess.DEVNULL)
                site=Path(td)/'site';d=json.loads((site/'data/catalogue.json').read_text())
                self.assertEqual([p['id'] for p in d['items']],visible)
                self.assertTrue((site/'admin/index.html').exists())
                self.assertTrue((site/chosen['path'].strip('/')).exists())
                for row in json.loads((site/'data/admin-catalogue.json').read_text())['items']:
                    target=site/row['path'].removeprefix('/schoolwear-quickshop/ux-studio/').strip('/')
                    self.assertTrue(target.exists(),row['id'])
                self.assertEqual(len(json.loads((site/'data/admin-catalogue.json').read_text())['items']),len(KNOWN))
                self.assertNotIn('chatgpt.site',(site/'admin.js').read_text())

if __name__=='__main__':unittest.main()
