import unittest
from harness import find_node, make_tree, solve, tree_values


class TestTrees(unittest.TestCase):
    def test_104(self):
        self.assertEqual(solve(104, "maxDepth", make_tree([3, 9, 20, None, None, 15, 7])), 3)
        self.assertEqual(solve(104, "maxDepth", make_tree([1, None, 2])), 2)
        self.assertEqual(solve(104, "maxDepth", None), 0)

    def test_872(self):
        a = make_tree([3, 5, 1, 6, 2, 9, 8, None, None, 7, 4])
        b = make_tree([3, 5, 1, 6, 7, 4, 2, None, None, None, None, None, None, 9, 8])
        self.assertTrue(solve(872, "leafSimilar", a, b))
        self.assertFalse(solve(872, "leafSimilar", make_tree([1, 2, 3]), make_tree([1, 3, 2])))

    def test_1448(self):
        self.assertEqual(solve(1448, "goodNodes", make_tree([3, 1, 4, 3, None, 1, 5])), 4)
        self.assertEqual(solve(1448, "goodNodes", make_tree([3, 3, None, 4, 2])), 3)
        self.assertEqual(solve(1448, "goodNodes", make_tree([1])), 1)
        self.assertEqual(solve(1448, "goodNodes", make_tree([-1, -2, -3])), 1)

    def test_437(self):
        tree = make_tree([10, 5, -3, 3, 2, None, 11, 3, -2, None, 1])
        self.assertEqual(solve(437, "pathSum", tree, 8), 3)
        tree = make_tree([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, 5, 1])
        self.assertEqual(solve(437, "pathSum", tree, 22), 3)
        self.assertEqual(solve(437, "pathSum", None, 0), 0)

    def test_1372(self):
        tree = make_tree([1, None, 1, 1, 1, None, None, 1, 1, None, 1, None, None, None, 1])
        self.assertEqual(solve(1372, "longestZigZag", tree), 3)
        tree = make_tree([1, 1, 1, None, 1, None, None, 1, 1, None, 1])
        self.assertEqual(solve(1372, "longestZigZag", tree), 4)
        self.assertEqual(solve(1372, "longestZigZag", make_tree([1])), 0)

    def test_236(self):
        root = make_tree([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])
        p, q = find_node(root, 5), find_node(root, 1)
        self.assertIs(solve(236, "lowestCommonAncestor", root, p, q), root)
        p, q = find_node(root, 5), find_node(root, 4)
        self.assertIs(solve(236, "lowestCommonAncestor", root, p, q), p)
        root = make_tree([1, 2])
        p, q = find_node(root, 1), find_node(root, 2)
        self.assertIs(solve(236, "lowestCommonAncestor", root, p, q), p)

    def test_199(self):
        self.assertEqual(solve(199, "rightSideView", make_tree([1, 2, 3, None, 5, None, 4])), [1, 3, 4])
        self.assertEqual(solve(199, "rightSideView", make_tree([1, 2, 3, 4, None, None, None, 5])), [1, 3, 4, 5])
        self.assertEqual(solve(199, "rightSideView", None), [])

    def test_1161(self):
        self.assertEqual(solve(1161, "maxLevelSum", make_tree([1, 7, 0, 7, -8, None, None])), 2)
        self.assertEqual(solve(1161, "maxLevelSum", make_tree([989, None, 10250, 98693, -89388, None, None, None, -32127])), 2)
        self.assertEqual(solve(1161, "maxLevelSum", make_tree([5, -1, -1])), 1)

    def test_700(self):
        root = make_tree([4, 2, 7, 1, 3])
        self.assertEqual(tree_values(solve(700, "searchBST", root, 2)), [2, 1, 3])
        self.assertIsNone(solve(700, "searchBST", root, 5))

    def test_450(self):
        self.assertEqual(tree_values(solve(450, "deleteNode", make_tree([5, 3, 6, 2, 4, None, 7]), 3)), [5, 4, 6, 2, None, None, 7])
        self.assertEqual(tree_values(solve(450, "deleteNode", make_tree([5, 3, 6, 2, 4, None, 7]), 0)), [5, 3, 6, 2, 4, None, 7])
        self.assertEqual(tree_values(solve(450, "deleteNode", make_tree([5, 3, 6]), 5)), [6, 3])
        self.assertIsNone(solve(450, "deleteNode", make_tree([]), 0))


if __name__ == "__main__":
    unittest.main()
