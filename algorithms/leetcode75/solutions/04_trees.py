# problem: 104
class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if root is None:
            return 0
        return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))

# problem: 872
class Solution:
    def leafSimilar(self, root1: Optional[TreeNode], root2: Optional[TreeNode]) -> bool:
        def leaves(node, out):
            if node is None:
                return out
            if node.left is None and node.right is None:
                out.append(node.val)
            leaves(node.left, out)
            leaves(node.right, out)
            return out
        return leaves(root1, []) == leaves(root2, [])

# problem: 1448
class Solution:
    def goodNodes(self, root: TreeNode) -> int:
        def dfs(node, best):
            if node is None:
                return 0
            good = 1 if node.val >= best else 0
            best = max(best, node.val)
            return good + dfs(node.left, best) + dfs(node.right, best)
        return dfs(root, root.val)

# problem: 437
class Solution:
    def pathSum(self, root: Optional[TreeNode], targetSum: int) -> int:
        seen = {0: 1}
        def dfs(node, running):
            if node is None:
                return 0
            running += node.val
            count = seen.get(running - targetSum, 0)
            seen[running] = seen.get(running, 0) + 1
            count += dfs(node.left, running) + dfs(node.right, running)
            seen[running] -= 1
            return count
        return dfs(root, 0)

# problem: 1372
class Solution:
    def longestZigZag(self, root: Optional[TreeNode]) -> int:
        best = 0
        def dfs(node):
            nonlocal best
            if node is None:
                return -1, -1
            _, left_right = dfs(node.left)
            right_left, _ = dfs(node.right)
            go_left = 1 + left_right
            go_right = 1 + right_left
            best = max(best, go_left, go_right)
            return go_left, go_right
        dfs(root)
        return best

# problem: 236
class Solution:
    def lowestCommonAncestor(self, root: "TreeNode", p: "TreeNode", q: "TreeNode") -> "TreeNode":
        if root is None or root is p or root is q:
            return root
        left = self.lowestCommonAncestor(root.left, p, q)
        right = self.lowestCommonAncestor(root.right, p, q)
        if left and right:
            return root
        return left or right

# problem: 199
class Solution:
    def rightSideView(self, root: Optional[TreeNode]) -> List[int]:
        from collections import deque
        if root is None:
            return []
        view, queue = [], deque([root])
        while queue:
            last = None
            for _ in range(len(queue)):
                last = queue.popleft()
                if last.left:
                    queue.append(last.left)
                if last.right:
                    queue.append(last.right)
            view.append(last.val)
        return view

# problem: 1161
class Solution:
    def maxLevelSum(self, root: Optional[TreeNode]) -> int:
        from collections import deque
        queue = deque([root])
        best_sum, best_level, level = float("-inf"), 0, 0
        while queue:
            level += 1
            total = 0
            for _ in range(len(queue)):
                node = queue.popleft()
                total += node.val
                if node.left:
                    queue.append(node.left)
                if node.right:
                    queue.append(node.right)
            if total > best_sum:
                best_sum, best_level = total, level
        return best_level

# problem: 700
class Solution:
    def searchBST(self, root: Optional[TreeNode], val: int) -> Optional[TreeNode]:
        while root and root.val != val:
            root = root.left if val < root.val else root.right
        return root

# problem: 450
class Solution:
    def deleteNode(self, root: Optional[TreeNode], key: int) -> Optional[TreeNode]:
        if root is None:
            return None
        if key < root.val:
            root.left = self.deleteNode(root.left, key)
        elif key > root.val:
            root.right = self.deleteNode(root.right, key)
        else:
            if root.left is None:
                return root.right
            if root.right is None:
                return root.left
            smallest = root.right
            while smallest.left:
                smallest = smallest.left
            root.val = smallest.val
            root.right = self.deleteNode(root.right, smallest.val)
        return root
