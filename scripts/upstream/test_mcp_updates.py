"""MCP 来源发现与固定制品审核的相关单文件测试；不执行上游代码。"""
import base64
import copy
import hashlib
import io
import json
import os
import subprocess
import tarfile
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch
from mcp_updates import discover, prepare_update, AuditBlocked, inspect_archive, fixed_artifact
import registry_attachments
from registry_attachments import RegistryAttachments


def archive(version='1.0.0', dependencies=None, license_text=b'MIT previously reviewed', link=False,
            files=None, entry=None):
    manifest={'name':'example-mcp','version':version,'license':'MIT','engines':{'node':'>=22'},'dependencies':dependencies or {'example':'1.0.0'}}
    if entry:
        manifest['main'] = entry
    output=io.BytesIO()
    with tarfile.open(fileobj=output,mode='w:gz') as tar:
        contents = {'package.json': json.dumps(manifest).encode(), 'LICENSE': license_text,
                    'main.js': b'throw new Error("must not execute")', **(files or {})}
        for name,body in contents.items():
            info=tarfile.TarInfo('package/'+name);info.size=len(body);tar.addfile(info,io.BytesIO(body))
        if link:
            info=tarfile.TarInfo('package/alias');info.type=tarfile.SYMTYPE;info.linkname='/etc/passwd';tar.addfile(info)
    return output.getvalue()


def published(version, body):
    return {'name':'example-mcp','version':version,'dist':{'tarball':f'https://registry.npmjs.org/example-mcp/-/example-mcp-{version}.tgz','integrity':'sha512-'+base64.b64encode(hashlib.sha512(body).digest()).decode()}}


def fixture_git(root, *args):
    env = {key: os.environ[key] for key in ('PATH', 'SYSTEMROOT', 'WINDIR') if key in os.environ}
    env.update(GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM='1', GIT_ALLOW_PROTOCOL='')
    return subprocess.run(['git', '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
                           '-c', 'commit.gpgsign=false', *args], cwd=root, env=env, check=True,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE).stdout


class McpUpdatesTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.entry = self.root / 'entries/demo-mcp'
        self.entry.mkdir(parents=True)
        (self.entry / 'usage.md').write_text('Synthetic Registry entry')
        fixture_git(self.root, 'init', '--template=', '-q')
        self.snapshot = self.commit_attachments()
        self.old=archive();self.new=archive('1.1.0')
        self.manifest={'id':'demo-mcp','name':'Demo','type':'mcp','version':'1.0.0','description':'Example service','install':{'method':'npx','packageName':'example-mcp','command':'npx','args':['--yes','--ignore-scripts','example-mcp@1.0.0']},'connection':{'transport':'stdio','command':'npx','args':['--yes','--ignore-scripts','example-mcp@1.0.0']}}
        self.sidecar={'identity':{'kind':'service','id':'demo-mcp'},'presentation':{'i18n':{'zh-CN':{'summary':'示例服务'}}},'release':{'state':'known','version':'1.0.0','versionScheme':'semver'},'provenance':{'content':{'kind':'package','url':'https://www.npmjs.com/package/example-mcp','ref':'1.0.0','sha256':hashlib.sha256(self.old).hexdigest(),'path':'package'}},'governance':{'availability':'installable','license':{'state':'known','value':'MIT','evidencePath':'LICENSE'},'redistribution':'allowed','compliance':{'reviewedRef':'1.0.0','reviewedAt':'2026-10-01','reviewedBy':'previous-reviewer','licenseEvidencePath':'LICENSE','upstreamEndorsed':False}},'timestamps':{}}
        self.documents={'https://registry.npmjs.org/example-mcp/latest':published('1.1.0',self.new),'https://registry.npmjs.org/example-mcp/1.0.0':published('1.0.0',self.old)}
        self.artifacts={published('1.0.0',self.old)['dist']['tarball']:self.old,published('1.1.0',self.new)['dist']['tarball']:self.new}

    def commit_attachments(self):
        fixture_git(self.root, 'add', '--', 'entries')
        fixture_git(self.root, 'commit', '-qm', 'Synthetic Registry evidence')
        return RegistryAttachments.at_head(self.root)

    def replace_artifact(self, version, body):
        metadata = published(version, body)
        suffix = 'latest' if version == '1.1.0' else version
        self.documents[f'https://registry.npmjs.org/example-mcp/{suffix}'] = metadata
        self.artifacts[metadata['dist']['tarball']] = body
        if version == '1.0.0':
            self.old = body
            self.sidecar['provenance']['content']['sha256'] = hashlib.sha256(body).hexdigest()

    def prepare(self):
        result=discover(self.manifest,self.documents.__getitem__)
        return prepare_update(self.manifest,self.sidecar,result,self.documents.__getitem__,self.artifacts.__getitem__,
                              '2026-10-31T08:00:00Z',registry_attachments=self.snapshot)

    def test_discovers_npm_and_never_executes_the_package(self):
        result=discover(self.manifest,self.documents.__getitem__)
        self.assertEqual(result['status'],'outdated');self.assertEqual(result['latestVersion'],'1.1.0')
        manifest,sidecar,audit=self.prepare()
        self.assertEqual(manifest['connection']['args'][-1],'example-mcp@1.1.0')
        self.assertEqual(sidecar['governance']['compliance']['reviewedRef'],'1.1.0')
        self.assertTrue(sidecar['governance']['compliance']['reviewedBy'].startswith('automated:'))
        self.assertFalse(sidecar['governance']['compliance']['upstreamEndorsed'])
        self.assertEqual(audit['contentSha256'],hashlib.sha256(self.new).hexdigest())
        self.assertEqual(audit['licenseEvidenceSha256'], {'LICENSE': hashlib.sha256(b'MIT previously reviewed').hexdigest()})
        self.assertNotIn('registryAttachments', audit)
        self.assertNotIn('source',manifest)
        # Python 实际生成的回执交给 Node 真实共享契约，不用另造成功回执冒充组合验收。
        with tempfile.TemporaryDirectory() as temporary:
            payload=Path(temporary)/'receipt.json';payload.write_text(json.dumps({'manifest':manifest,'catalog':sidecar,'receipt':audit}))
            code="import fs from 'node:fs'; import {validateMcpPackageReview} from './scripts/catalog/automated-mcp-review.mjs'; const p=JSON.parse(fs.readFileSync(process.argv[1],'utf8')); const errors=validateMcpPackageReview(p.manifest,p.catalog,p.receipt); if(errors.length) throw new Error(errors.join(';'));"
            subprocess.run(['node','--input-type=module','-e',code,str(payload)],cwd=Path(__file__).resolve().parents[2],check=True,capture_output=True,text=True)


    def test_current_and_rollback_are_distinct(self):
        self.documents['https://registry.npmjs.org/example-mcp/latest']=published('1.0.0',self.old)
        self.assertEqual(discover(self.manifest,self.documents.__getitem__)['status'],'current')
        self.documents['https://registry.npmjs.org/example-mcp/latest']=published('0.9.0',self.old)
        self.assertEqual(discover(self.manifest,self.documents.__getitem__)['status'],'upstream-version-behind')

    def test_remote_and_parent_app_are_not_local_updates(self):
        self.assertEqual(discover({'id':'hosted','type':'mcp','version':'1.0','connection':{'transport':'streamable-http','url':'https://example.com/mcp'}},lambda _:None)['status'],'remote-managed')
        self.assertEqual(discover({'id':'app','type':'mcp','version':'1.0','sourceAppId':'example','connection':{'transport':'stdio'}},lambda _:None)['status'],'app-managed')

    def test_version_scheme_mismatch_is_not_reported_as_current_or_downgraded(self):
        manifest={**self.manifest,'version':'2026.1.26'}
        result=discover(manifest,lambda url:published('2.0.1',self.new),version_scheme='calver')
        self.assertEqual(result['status'],'version-scheme-mismatch')
        self.assertEqual(discover(self.manifest,lambda url:published('1.1.0',self.new),version_scheme='opaque')['status'],'manual-review-required')

    def test_malformed_registry_payload_is_a_reportable_audit_block(self):
        with self.assertRaises(AuditBlocked):discover(self.manifest,lambda url:[])
        for payload in [{'urls':None},{'urls':[None]},{'urls':[{'filename':'x-none-any.whl','digests':None}]}]:
            with self.subTest(payload=payload),self.assertRaises(AuditBlocked):fixed_artifact(payload,'pypi')

    def test_changed_license_paths_are_available_for_review_without_copying_sources(self):
        body=archive('1.1.0',license_text=b'changed terms')
        self.documents['https://registry.npmjs.org/example-mcp/latest']=published('1.1.0',body)
        self.artifacts[published('1.1.0',body)['dist']['tarball']]=body
        with self.assertRaises(AuditBlocked) as raised:self.prepare()
        findings = raised.exception.findings
        self.assertEqual(findings['licenseOrNoticePaths'], ['LICENSE'])
        self.assertEqual(findings['registryAttachments']['declaredPaths']['LICENSE']['status'], 'absent')
        self.assertNotEqual(findings['previousArtifact']['recognizedEvidence'], findings['candidateArtifact']['recognizedEvidence'])

    def test_pypi_discovery_and_unsupported_feed_are_explicit(self):
        manifest={**self.manifest,'install':{'method':'uvx','packageName':'example-mcp'}}
        result=discover(manifest,lambda url:{'info':{'name':'example-mcp','version':'1.2.0'},'urls':[]})
        self.assertEqual(result['latestVersion'],'1.2.0');self.assertEqual(result['ecosystem'],'pypi')
        manifest['install']={'method':'docker','packageName':'ghcr.io/example/server'}
        self.assertEqual(discover(manifest,lambda _:None)['status'],'requires-version-feed')

    def test_license_dependency_link_and_digest_changes_block_automatic_approval(self):
        for body in [archive('1.1.0',license_text=b'new terms'),archive('1.1.0',dependencies={'example':'2'}),archive('1.1.0',link=True)]:
            with self.subTest(sha=hashlib.sha256(body).hexdigest()):
                self.new=body;self.documents['https://registry.npmjs.org/example-mcp/latest']=published('1.1.0',body);self.artifacts[published('1.1.0',body)['dist']['tarball']]=body
                with self.assertRaises(AuditBlocked):self.prepare()
        self.new=archive('1.1.0');self.documents['https://registry.npmjs.org/example-mcp/latest']=published('1.1.0',self.new)
        self.artifacts[published('1.1.0',self.new)['dist']['tarball']]=b'corrupt'
        with self.assertRaises(AuditBlocked):self.prepare()

    def test_listing_only_is_not_promoted(self):
        self.sidecar['governance']['availability']='listing-only'
        with self.assertRaisesRegex(AuditBlocked,'准入'):self.prepare()
        self.assertEqual(self.sidecar['governance']['availability'],'listing-only')

    def test_runtime_claims_need_new_evidence(self):
        self.sidecar['presentation']['i18n']['zh-CN']['description']='版本 1.0.0 已进行真实运行验收'
        with self.assertRaisesRegex(AuditBlocked,'版本相关'):self.prepare()

    def test_github_container_feed_is_discovered_without_pulling_images(self):
        manifest={**self.manifest,'id':'github-mcp','install':{'method':'docker','packageName':'ghcr.io/github/github-mcp-server'}}
        result=discover(manifest,lambda url:{'tag_name':'v1.2.0'})
        self.assertEqual(result['status'],'outdated')
        self.assertEqual(result['ecosystem'],'github-release')
        with self.assertRaisesRegex(AuditBlocked,'容器'):prepare_update(manifest,self.sidecar,result)

    def test_pypi_wheel_is_verified_and_versioned_license_path_advances(self):
        def wheel(version,dependency='example==1'):
            output=io.BytesIO()
            with zipfile.ZipFile(output,'w') as bundle:
                bundle.writestr(f'example_mcp-{version}.dist-info/METADATA',f'Name: example-mcp\nVersion: {version}\nLicense: MIT\nRequires-Python: >=3.10\nRequires-Dist: {dependency}\n')
                bundle.writestr(f'example_mcp-{version}.dist-info/licenses/LICENSE','previously reviewed license')
                bundle.writestr('example_mcp/main.py','raise Exception("must not execute")')
            return output.getvalue()
        def metadata(version,body):
            return {'info':{'name':'example-mcp','version':version},'urls':[{'filename':f'example_mcp-{version}-py3-none-any.whl','url':f'https://files.pythonhosted.org/example_mcp-{version}-py3-none-any.whl','digests':{'sha256':hashlib.sha256(body).hexdigest()}}]}
        old,new=wheel('1.0.0'),wheel('1.1.0')
        manifest=copy.deepcopy(self.manifest)
        for config in [manifest['install'],manifest['connection']]:config.update(command='uvx',args=['example-mcp==1.0.0'])
        manifest['install']['method']='uvx'
        sidecar=copy.deepcopy(self.sidecar)
        sidecar['provenance']['content'].update(url='https://pypi.org/project/example-mcp/',sha256=hashlib.sha256(old).hexdigest())
        sidecar['provenance']['content'].pop('path',None)
        path='example_mcp-1.0.0.dist-info/licenses/LICENSE'
        sidecar['governance']['license']['evidencePath']=path
        sidecar['governance']['compliance']['licenseEvidencePath']=path
        result=discover(manifest,lambda url:metadata('1.1.0',new))
        result['metadata']=metadata('1.1.0',new)
        artifacts={metadata('1.0.0',old)['urls'][0]['url']:old,metadata('1.1.0',new)['urls'][0]['url']:new}
        updated,catalog,receipt=prepare_update(manifest,sidecar,result,lambda url:metadata('1.0.0',old),artifacts.__getitem__,
                                               registry_attachments=self.snapshot)
        self.assertEqual(updated['connection']['args'],['example-mcp==1.1.0'])
        self.assertIn('example_mcp-1.1.0.dist-info/licenses/LICENSE',receipt['licenseEvidenceSha256'])
        self.assertEqual(catalog['governance']['compliance']['licenseEvidencePath'],'example_mcp-1.1.0.dist-info/licenses/LICENSE')
        # 所需 Python 或依赖变化不能机械继承。
        changed=wheel('1.1.0',dependency='example==2')
        result['metadata']=metadata('1.1.0',changed);artifacts[result['metadata']['urls'][0]['url']]=changed
        with self.assertRaisesRegex(AuditBlocked,'依赖'):
            prepare_update(manifest,sidecar,result,lambda url:metadata('1.0.0',old),artifacts.__getitem__,
                           registry_attachments=self.snapshot)
        # A repository-root license and notice cannot become wheel license evidence.
        (self.entry / 'LICENSE').write_text('Synthetic Registry license')
        (self.entry / 'THIRD_PARTY_NOTICES.md').write_text('Synthetic Registry wheel notice')
        snapshot = self.commit_attachments()
        sidecar['governance']['license']['evidencePath'] = 'LICENSE'
        sidecar['governance']['compliance'].update(licenseEvidencePath='LICENSE', noticePath='THIRD_PARTY_NOTICES.md')
        result['metadata'] = metadata('1.1.0', new)
        artifacts[result['metadata']['urls'][0]['url']] = new
        with self.assertRaises(AuditBlocked) as raised:
            prepare_update(manifest,sidecar,result,lambda url:metadata('1.0.0',old),artifacts.__getitem__,
                           registry_attachments=snapshot)
        findings = raised.exception.findings
        self.assertEqual(findings['registryAttachments']['declaredPaths']['LICENSE']['status'], 'present')
        self.assertEqual(findings['previousArtifact']['declaredPaths']['LICENSE']['status'], 'absent')
        self.assertIn(path, findings['previousArtifact']['recognizedEvidence'])
        self.assertIn('example_mcp-1.1.0.dist-info/licenses/LICENSE', findings['candidateArtifact']['recognizedEvidence'])

    def test_npm_attachment_notice_stays_separate_from_the_matched_package_license(self):
        notice = 'THIRD_PARTY_NOTICES.md'
        attachment = b'synthetic registry-only notice text'
        (self.entry / notice).write_bytes(attachment)
        self.snapshot = self.commit_attachments()
        self.sidecar['governance']['compliance']['noticePath'] = notice
        with self.assertRaises(AuditBlocked) as raised:
            self.prepare()
        result = raised.exception.findings
        self.assertEqual(result['registryAttachments']['revision'], self.snapshot.revision)
        self.assertEqual(result['registryAttachments']['declaredPaths'][notice], {
            'path': 'entries/demo-mcp/' + notice, 'status': 'present', 'sha256': hashlib.sha256(attachment).hexdigest(),
        })
        for scope, version, body in [('previousArtifact', '1.0.0', self.old), ('candidateArtifact', '1.1.0', self.new)]:
            artifact = result[scope]
            self.assertEqual((artifact['version'], artifact['sha256']), (version, hashlib.sha256(body).hexdigest()))
            self.assertEqual(artifact['declaredPaths'][notice]['status'], 'absent')
            self.assertEqual(artifact['declaredPaths']['LICENSE']['status'], 'recognized')
        self.assertNotIn(attachment.decode(), json.dumps(result))

    def test_same_name_matches_in_both_scopes_even_when_digests_are_equal(self):
        for body in [b'Synthetic different directory copy', b'MIT previously reviewed']:
            with self.subTest(same=body.startswith(b'MIT')):
                attachment = self.entry / 'LICENSE'
                attachment.write_bytes(body)
                if body.startswith(b'MIT'):
                    attachment.chmod(0o755)
                self.snapshot = self.commit_attachments()
                with self.assertRaises(AuditBlocked) as raised:
                    self.prepare()
                findings = raised.exception.findings
                self.assertEqual(findings['registryAttachments']['declaredPaths']['LICENSE']['sha256'], hashlib.sha256(body).hexdigest())
                self.assertEqual(findings['previousArtifact']['declaredPaths']['LICENSE']['status'], 'recognized')

    def test_path_present_but_not_recognized_cannot_establish_package_evidence(self):
        notice = 'THIRD_PARTY_NOTICES.md'
        files = {notice: b'synthetic in-package file outside the evidence patterns'}
        self.replace_artifact('1.0.0', archive(files=files))
        self.replace_artifact('1.1.0', archive('1.1.0', files=files))
        self.sidecar['governance']['compliance']['noticePath'] = notice
        with self.assertRaises(AuditBlocked) as raised:
            self.prepare()
        for scope in ('previousArtifact', 'candidateArtifact'):
            found = raised.exception.findings[scope]['declaredPaths'][notice]
            self.assertEqual(found['status'], 'present-not-recognized')
            self.assertEqual(found['matches'], [{'path': notice, 'sha256': hashlib.sha256(files[notice]).hexdigest()}])

    def test_old_path_must_be_exact_and_normalized_new_path_must_be_unique(self):
        path = 'example-1.0.0.dist-info/licenses/LICENSE'
        old_files = {path: b'Synthetic terms'}
        new_files = {'example-1.1.0.dist-info/licenses/LICENSE': b'Synthetic terms'}
        self.replace_artifact('1.0.0', archive(files=old_files))
        self.replace_artifact('1.1.0', archive('1.1.0', files=new_files))
        compliance = self.sidecar['governance']['compliance']
        compliance['licenseEvidencePath'] = 'different-1.0.0.dist-info/licenses/LICENSE'
        with self.assertRaises(AuditBlocked) as mismatched:
            self.prepare()
        self.assertEqual(mismatched.exception.findings['previousArtifact']['declaredPaths'][compliance['licenseEvidencePath']]['matches'][0]['path'], path)
        compliance['licenseEvidencePath'] = path
        new_files['different-1.1.0.dist-info/licenses/LICENSE'] = b'Synthetic terms'
        self.replace_artifact('1.1.0', archive('1.1.0', files=new_files))
        with self.assertRaisesRegex(AuditBlocked, '歧义') as ambiguous:
            self.prepare()
        self.assertEqual(ambiguous.exception.findings['candidateArtifact']['declaredPaths'][path]['matchCount'], 2)

    def test_rewriting_a_normalized_path_cannot_take_over_a_directory_attachment(self):
        old_path = 'example-1.0.0.dist-info/licenses/LICENSE'
        new_path = 'example-1.1.0.dist-info/licenses/LICENSE'
        self.replace_artifact('1.0.0', archive(files={old_path: b'Synthetic terms'}))
        self.replace_artifact('1.1.0', archive('1.1.0', files={new_path: b'Synthetic terms'}))
        self.sidecar['governance']['compliance']['licenseEvidencePath'] = old_path
        target = self.entry / new_path
        target.parent.mkdir(parents=True)
        target.write_bytes(b'Synthetic terms')
        self.snapshot = self.commit_attachments()
        with self.assertRaises(AuditBlocked) as raised:
            self.prepare()
        local = raised.exception.findings['registryAttachments']
        self.assertEqual(local['declaredPaths'][old_path]['status'], 'absent')
        self.assertEqual(local['rewrittenPaths'][new_path]['status'], 'present')

    def test_changed_or_removed_upstream_notice_still_blocks_and_old_digest_is_required(self):
        self.replace_artifact('1.0.0', archive(files={'NOTICE': b'Synthetic original terms'}))
        for files in ({}, {'NOTICE': b'Synthetic changed terms'}):
            with self.subTest(removed=not files):
                self.replace_artifact('1.1.0', archive('1.1.0', files=files))
                with self.assertRaises(AuditBlocked) as raised:
                    self.prepare()
                self.assertEqual(raised.exception.findings['licenseOrNoticePaths'], ['NOTICE'])
        self.sidecar['provenance']['content']['sha256'] = '0' * 64
        with self.assertRaisesRegex(AuditBlocked, '旧包') as raised:
            self.prepare()
        self.assertNotIn('previousArtifact', raised.exception.findings)

    def test_entrypoint_and_tool_count_continue_to_block(self):
        self.replace_artifact('1.1.0', archive('1.1.0', entry='other.js'))
        with self.assertRaisesRegex(AuditBlocked, '启动入口'):
            self.prepare()
        self.replace_artifact('1.1.0', archive('1.1.0'))
        self.manifest['toolCount'] = 1
        with self.assertRaisesRegex(AuditBlocked, '工具数量'):
            self.prepare()

    def test_attachments_are_observed_at_fixed_head_and_literal_path_only(self):
        old_snapshot = self.snapshot
        (self.entry / 'LICENSE').write_bytes(b'Synthetic untracked license')
        (self.entry / 'NOTICE-x').write_bytes(b'Synthetic exact other path')
        self.assertEqual(old_snapshot.observe('demo-mcp', 'LICENSE')['status'], 'absent')
        self.prepare()
        self.snapshot = self.commit_attachments()
        self.assertNotEqual(self.snapshot.revision, old_snapshot.revision)
        (self.entry / 'LICENSE').write_bytes(b'Mutable worktree modification')
        with patch.dict(os.environ, {'GIT_DIR': str(self.root / 'unknown-repo'), 'GIT_LITERAL_PATHSPECS': '0'}):
            self.assertEqual(self.snapshot.observe('demo-mcp', 'NOTICE-*')['status'], 'absent')
            self.assertEqual(self.snapshot.observe('demo-mcp', 'LICENSE')['sha256'],
                             hashlib.sha256(b'Synthetic untracked license').hexdigest())
        self.assertEqual(old_snapshot.observe('demo-mcp', 'LICENSE')['status'], 'absent')

    def test_unsafe_tree_objects_and_unavailable_snapshot_never_allow_a_receipt(self):
        (self.entry / 'alias').symlink_to('usage.md')
        (self.entry / 'directory').mkdir()
        (self.entry / 'directory/data').write_text('Synthetic child')
        (self.entry / 'oversize').write_bytes(b'synthetic')
        fixture_git(self.root, 'add', '--', 'entries')
        fixture_git(self.root, 'update-index', '--add', '--cacheinfo', f'160000,{self.snapshot.revision},entries/demo-mcp/subrepo')
        fixture_git(self.root, 'commit', '-qm', 'Synthetic nonregular evidence')
        self.snapshot = RegistryAttachments.at_head(self.root)
        for path, status in [('alias', 'symlink'), ('alias/NOTICE', 'symlink'), ('directory', 'directory'),
                             ('subrepo/NOTICE', 'gitlink'), ('oversize', 'oversize'), ('usage.md/NOTICE', 'not-directory')]:
            with self.subTest(path=path), patch.object(registry_attachments, 'MAX_ATTACHMENT_BYTES', 4):
                self.sidecar['governance']['compliance']['noticePath'] = path
                with self.assertRaises(AuditBlocked) as raised:
                    self.prepare()
                self.assertEqual(raised.exception.findings['registryAttachments']['declaredPaths'][path]['status'], status)
        for path in ['../synthetic', '/synthetic/notice', r'C:\synthetic\notice', 'nested//notice', ':(glob)NOTICE']:
            with self.subTest(path=path):
                self.sidecar['governance']['compliance']['noticePath'] = path
                with self.assertRaises(AuditBlocked) as raised:
                    self.prepare()
                self.assertEqual(raised.exception.findings['invalidEvidenceDeclarations'], ['compliance.noticePath'])
        self.sidecar['governance']['compliance'].pop('noticePath')
        self.snapshot = RegistryAttachments.at_head(self.root / 'not-a-checkout')
        with self.assertRaises(AuditBlocked) as raised:
            self.prepare()
        self.assertEqual(raised.exception.findings['registryAttachments']['declaredPaths']['LICENSE']['status'], 'unavailable')

    def test_package_identity_and_foreign_urls_cannot_be_rewritten(self):
        self.manifest['connection']['args']=['another-package@1.0.0']
        with self.assertRaises(AuditBlocked):self.prepare()
        self.manifest['install']['packageName']='https://attacker.invalid/file'
        self.assertEqual(discover(self.manifest,lambda _:None)['status'],'invalid-package-identity')


if __name__=='__main__':unittest.main()
