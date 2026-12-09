import unittest
from harness import solve


class TestGraphs(unittest.TestCase):
    def test_841(self):
        self.assertTrue(solve(841, "canVisitAllRooms", [[1], [2], [3], []]))
        self.assertFalse(solve(841, "canVisitAllRooms", [[1, 3], [3, 0, 1], [2], [0]]))

    def test_547(self):
        self.assertEqual(solve(547, "findCircleNum", [[1, 1, 0], [1, 1, 0], [0, 0, 1]]), 2)
        self.assertEqual(solve(547, "findCircleNum", [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), 3)

    def test_1466(self):
        self.assertEqual(solve(1466, "minReorder", 6, [[0, 1], [1, 3], [2, 3], [4, 0], [4, 5]]), 3)
        self.assertEqual(solve(1466, "minReorder", 5, [[1, 0], [1, 2], [3, 2], [3, 4]]), 2)
        self.assertEqual(solve(1466, "minReorder", 3, [[1, 0], [2, 0]]), 0)

    def test_399(self):
        out = solve(399, "calcEquation", [["a", "b"], ["b", "c"]], [2.0, 3.0],
                    [["a", "c"], ["b", "a"], ["a", "e"], ["a", "a"], ["x", "x"]])
        self.assertEqual([round(x, 5) for x in out], [6.0, 0.5, -1.0, 1.0, -1.0])
        out = solve(399, "calcEquation", [["a", "b"]], [0.5], [["a", "b"], ["b", "a"], ["a", "c"], ["x", "y"]])
        self.assertEqual([round(x, 5) for x in out], [0.5, 2.0, -1.0, -1.0])

    def test_1926(self):
        maze = [["+", "+", ".", "+"], [".", ".", ".", "+"], ["+", "+", "+", "."]]
        self.assertEqual(solve(1926, "nearestExit", maze, [1, 2]), 1)
        maze = [["+", "+", "+"], [".", ".", "."], ["+", "+", "+"]]
        self.assertEqual(solve(1926, "nearestExit", maze, [1, 0]), 2)
        self.assertEqual(solve(1926, "nearestExit", [[".", "+"]], [0, 0]), -1)

    def test_994(self):
        self.assertEqual(solve(994, "orangesRotting", [[2, 1, 1], [1, 1, 0], [0, 1, 1]]), 4)
        self.assertEqual(solve(994, "orangesRotting", [[2, 1, 1], [0, 1, 1], [1, 0, 1]]), -1)
        self.assertEqual(solve(994, "orangesRotting", [[0, 2]]), 0)
        self.assertEqual(solve(994, "orangesRotting", [[0]]), 0)


if __name__ == "__main__":
    unittest.main()
