"""Shared helpers for the LeetCode 75 Python solutions and their tests.

Solution files in ./solutions contain several problems, each starting with a
line `# problem: <id>`. Every section is a standalone LeetCode-style
`class Solution`, loaded into its own namespace so names never collide.
"""
import re
from pathlib import Path
from typing import *  # noqa: F401,F403  (LeetCode pre-imports typing)

ROOT = Path(__file__).parent
MARK = re.compile(r"^# problem: (\d+)\s*$", re.M)


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def sections() -> dict:
    found = {}
    for file in sorted((ROOT / "solutions").glob("*.py")):
        parts = MARK.split(file.read_text(encoding="utf-8"))
        for i in range(1, len(parts), 2):
            pid = int(parts[i])
            if pid in found:
                raise ValueError(f"Duplicate solution for {pid}")
            found[pid] = parts[i + 1].strip("\n") + "\n"
    return found


def load(pid: int) -> dict:
    """Execute one solution and return its namespace."""
    ns = {"__name__": f"p{pid}", "ListNode": ListNode, "TreeNode": TreeNode}
    exec("from typing import *\n" + sections()[pid], ns)
    return ns


def solve(pid: int, method: str, *args):
    return getattr(load(pid)["Solution"](), method)(*args)


def make_list(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head


def list_values(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out


def make_tree(values):
    """Build a tree from a LeetCode level-order list (None for gaps)."""
    if not values or values[0] is None:
        return None
    nodes = [TreeNode(values[0])]
    queue, i = [nodes[0]], 1
    while queue and i < len(values):
        node = queue.pop(0)
        for side in ("left", "right"):
            if i < len(values) and values[i] is not None:
                child = TreeNode(values[i])
                setattr(node, side, child)
                queue.append(child)
            i += 1
    return nodes[0]


def find_node(root, val):
    stack = [root]
    while stack:
        node = stack.pop()
        if node is None:
            continue
        if node.val == val:
            return node
        stack += [node.left, node.right]
    return None


def tree_values(root):
    """Level-order list with None gaps, trailing Nones removed."""
    out, queue = [], [root]
    while queue:
        node = queue.pop(0)
        if node is None:
            out.append(None)
            continue
        out.append(node.val)
        queue += [node.left, node.right]
    while out and out[-1] is None:
        out.pop()
    return out
