"""Read Registry evidence from one local Git commit, without reading the worktree."""
from __future__ import annotations

import hashlib
import os
import re
import subprocess
from dataclasses import dataclass
from pathlib import Path

MAX_ATTACHMENT_BYTES = 1024 * 1024
OBJECT_ID = re.compile(r'(?:[a-f0-9]{40}|[a-f0-9]{64})')
ENTRY_ID = re.compile(r'[a-z0-9][a-z0-9-]{0,159}')
UNSAFE_PATH_CHAR = re.compile(r'[\\:\x00-\x1f\x7f-\x9f\ud800-\udfff]')
REGULAR_MODES = {('100644', 'blob'), ('100755', 'blob')}
NODE_STATUS = {('040000', 'tree'): 'directory', ('120000', 'blob'): 'symlink', ('160000', 'commit'): 'gitlink'}


def safe_evidence_path(path):
    if not isinstance(path, str) or UNSAFE_PATH_CHAR.search(path) or len(path.encode('utf-8')) > 1024:
        return False
    parts = path.split('/')
    return len(parts) <= 32 and all(part and part not in ('.', '..') and part.casefold() != '.git' for part in parts)


def _git(root, *args):
    # In particular, no injected Git config, object directory, index, replace refs or promisor fetches.
    env = {name: os.environ[name] for name in ('PATH', 'SYSTEMROOT', 'WINDIR') if name in os.environ}
    env.update(GIT_CONFIG_NOSYSTEM='1', GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_SYSTEM=os.devnull,
               GIT_ALLOW_PROTOCOL='', GIT_NO_LAZY_FETCH='1', GIT_TERMINAL_PROMPT='0',
               GIT_CEILING_DIRECTORIES=str(root.parent), LC_ALL='C')
    return subprocess.run(
        ['git', '--no-optional-locks', '--no-replace-objects', '--literal-pathspecs', '-c', 'core.fsmonitor=', *args],
        cwd=root, env=env, check=True, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=5,
    ).stdout


def _tree_entry(root, tree, name):
    raw = _git(root, 'ls-tree', '-z', '--full-tree', tree, '--', name)
    if not raw:
        return None
    entry, terminator = raw.split(b'\0')
    metadata, actual_name = entry.split(b'\t', 1)
    mode, kind, oid = metadata.decode('ascii').split()
    if terminator or actual_name != name.encode('utf-8') or not OBJECT_ID.fullmatch(oid):
        raise ValueError('Invalid tree observation')
    return mode, kind, oid


@dataclass(frozen=True)
class RegistryAttachments:
    root: Path
    revision: str | None

    @classmethod
    def at_head(cls, root):
        root = Path(root).resolve()
        try:
            revision = _git(root, 'rev-parse', '--verify', 'HEAD^{commit}').decode('ascii').strip()
        except (OSError, ValueError, subprocess.SubprocessError):
            revision = ''
        return cls(root, revision if OBJECT_ID.fullmatch(revision) else None)

    def observe(self, entry_id, path):
        if not safe_evidence_path(path) or not isinstance(entry_id, str) or not ENTRY_ID.fullmatch(entry_id):
            return {'status': 'unsafe-path'}
        relative = f'entries/{entry_id}/{path}'
        if self.revision is None or not OBJECT_ID.fullmatch(self.revision):
            return {'path': relative, 'status': 'unavailable'}
        try:
            return self._observe(relative)
        except (OSError, ValueError, subprocess.SubprocessError):
            return {'path': relative, 'status': 'unavailable'}

    def _observe(self, relative):
        parts = relative.split('/')
        tree = self.revision
        for index, name in enumerate(parts):
            node = _tree_entry(self.root, tree, name)
            if node is None:
                return {'path': relative, 'status': 'absent'}
            mode, kind, oid = node
            if index < len(parts) - 1 and (mode, kind) == ('040000', 'tree'):
                tree = oid
                continue
            if index < len(parts) - 1 or (mode, kind) not in REGULAR_MODES:
                return {
                    'path': relative,
                    'status': NODE_STATUS.get((mode, kind), 'not-directory' if (mode, kind) in REGULAR_MODES else 'unavailable'),
                    'at': '/'.join(parts[:index + 1]),
                }
            # Size and bytes are checked against the same immutable blob OID.
            size = int(_git(self.root, 'cat-file', '-s', oid))
            if size < 0 or size > MAX_ATTACHMENT_BYTES:
                return {'path': relative, 'status': 'oversize'}
            data = _git(self.root, 'cat-file', 'blob', oid)
            if len(data) != size:
                return {'path': relative, 'status': 'unavailable'}
            return {'path': relative, 'status': 'present', 'sha256': hashlib.sha256(data).hexdigest()}
        raise ValueError('Missing tree path')
